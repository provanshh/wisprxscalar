// `npm run dev`: starts the API server, waits until it answers, then starts the web app.
// Both logs share this terminal ([api] / [web]); Ctrl+C stops both.
// Works on Windows, macOS and Linux with no extra packages.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Same PORT the server reads from .env (default 4001); the Vite proxy follows it too.
function readPort() {
  if (process.env.PORT) return process.env.PORT;
  for (const f of [path.join(root, '.env'), path.join(root, 'server', '.env')]) {
    if (!fs.existsSync(f)) continue;
    const m = fs.readFileSync(f, 'utf8').match(/^\s*PORT\s*=\s*(\d+)\s*$/m);
    if (m) return m[1];
  }
  return '4001';
}
const port = readPort();

const children = [];
let stopping = false;

function run(name, color, args) {
  // one fixed command string (no user input), so shell: true is safe and avoids Node's DEP0190 warning
  const child = spawn(`npm ${args.join(' ')}`, {
    cwd: root,
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, FORCE_COLOR: '1' },
  });
  const tag = `\x1b[${color}m[${name}]\x1b[0m `;
  for (const stream of [child.stdout, child.stderr]) {
    let buf = '';
    stream.on('data', (d) => {
      buf += d.toString();
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() ?? '';
      for (const line of lines) process.stdout.write(tag + line + '\n');
    });
  }
  child.on('exit', (code) => {
    if (stopping) return;
    console.log(`${tag}stopped (exit ${code ?? 'signal'}), stopping the rest`);
    stopAll(code ?? 1);
  });
  children.push(child);
  return child;
}

function killTree(child) {
  if (child.exitCode !== null || !child.pid) return;
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  else child.kill('SIGTERM');
}

function stopAll(code = 0) {
  if (stopping) return;
  stopping = true;
  children.forEach(killTree);
  process.exit(code);
}
process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));

/** Is anything accepting connections on localhost:port (IPv6 or IPv4)? */
function portBusy() {
  const tryHost = (host) =>
    new Promise((resolve) => {
      const s = net.connect({ host, port: Number(port) });
      s.setTimeout(800);
      s.once('connect', () => (s.destroy(), resolve(true)));
      s.once('timeout', () => (s.destroy(), resolve(false)));
      s.once('error', () => resolve(false));
    });
  return Promise.all([tryHost('::1'), tryHost('127.0.0.1')]).then(([a, b]) => a || b);
}

/** True only if HelpMe's own API answers (another app on the port does not count). */
async function isHelpMeApi(timeoutMs = 2000) {
  try {
    const r = await fetch(`http://localhost:${port}/api/health`, { signal: AbortSignal.timeout(timeoutMs) });
    const j = r.ok ? await r.json() : null;
    return Boolean(j && j.ok && 'store' in j);
  } catch {
    return false;
  }
}

async function waitForApi(ms) {
  const until = Date.now() + ms;
  while (Date.now() < until && !stopping) {
    if (await isHelpMeApi()) return true;
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

let ok;
if (await portBusy()) {
  if (await isHelpMeApi()) {
    console.log(`\x1b[36m[api]\x1b[0m HelpMe API already running on port ${port}, using it`);
    ok = true;
  } else {
    console.error(
      `\x1b[31m[dev]\x1b[0m Port ${port} is used by another app, so the HelpMe API cannot start there.\n` +
        `      Pick a free port: add PORT=4002 (for example) to .env, then run npm run dev again.`,
    );
    process.exit(1);
  }
} else {
  run('api', '36', ['run', 'dev:server']);
  ok = await waitForApi(45_000);
}
if (!stopping) {
  if (!ok) console.log(`\x1b[33m[dev]\x1b[0m API not answering on port ${port} yet; starting the web app anyway`);
  run('web', '35', ['run', 'dev:web']);
}

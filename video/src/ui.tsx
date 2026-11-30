import { loadFont as loadNoto } from '@remotion/google-fonts/NotoSansDevanagari';
import { loadFont as loadOutfit } from '@remotion/google-fonts/Outfit';
import { Mic } from 'lucide-react';
import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const { fontFamily: outfit } = loadOutfit('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin'] });
const { fontFamily: noto } = loadNoto('normal', { weights: ['400', '600', '700'], subsets: ['devanagari'] });
export const FONT = `${outfit}, ${noto}, 'Nirmala UI', system-ui, sans-serif`;

/** HelpMe brand palette (same tokens as the app). */
export const C = {
  primary: '#2e4a36',
  dark: '#1f3626',
  deeper: '#15261b',
  soft: '#eaf2ec',
  accent: '#f5a623',
  accentDark: '#d98c0a',
  accentSoft: '#fff3db',
  sos: '#e5383b',
  sosSoft: '#ffe3e1',
  text: '#1c2820',
  muted: '#5c6a61',
  bg: '#f8f9f5',
  surface: '#ffffff',
  border: '#e5e9e1',
  success: '#2f9e5b',
  wa: '#25D366',
  waSoft: '#d9fdd3',
  map: '#e7eee2',
  block: '#f4f7f1',
  road: '#ffffff',
  park: '#cfe3c8',
  water: '#bfe0ef',
};

/* ------------------------------------------------------------ time helpers */

/** Seconds since the start of the current <Sequence>. */
export function useT(): number {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
}

/** 0 → 1 spring that starts at `at` seconds. */
export function pop(t: number, at: number, damping = 13): number {
  if (t < at) return 0;
  return spring({ frame: (t - at) * 30, fps: 30, config: { damping, mass: 0.6, stiffness: 150 } });
}

/** 0 → 1 eased ramp between a and b seconds. */
export function ramp(t: number, a: number, b: number, easing = Easing.out(Easing.cubic)): number {
  if (b <= a) return t >= b ? 1 : 0;
  return interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });
}

/* ------------------------------------------------------------ sound */

export const Sfx: React.FC<{ name: string; at: number; volume?: number }> = ({ name, at, volume = 0.6 }) => (
  <Sequence from={Math.max(0, Math.round(at * 30))} layout="none" name={`sfx:${name}`}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

/* ------------------------------------------------------------ layout */

export const SceneShell: React.FC<{ dark?: boolean; children: React.ReactNode; whoosh?: boolean }> = ({ dark, children, whoosh = true }) => {
  const t = useT();
  const p = ramp(t, 0, 0.45);
  return (
    <AbsoluteFill style={{ background: dark ? C.dark : C.bg, fontFamily: FONT, color: dark ? '#fff' : C.text, overflow: 'hidden' }}>
      <Blobs dark={dark} />
      <AbsoluteFill style={{ opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>{children}</AbsoluteFill>
      {whoosh && <Sfx name="whoosh" at={0} volume={0.35} />}
    </AbsoluteFill>
  );
};

/** Soft flat background shapes that drift slowly. */
const Blobs: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const t = useT();
  const a = dark ? 'rgba(245,166,35,0.07)' : 'rgba(46,74,54,0.05)';
  const b = dark ? 'rgba(255,255,255,0.04)' : 'rgba(245,166,35,0.08)';
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', width: 900, height: 900, borderRadius: '50%', background: a, left: -300 + Math.sin(t / 3) * 40, top: -350 }} />
      <div style={{ position: 'absolute', width: 700, height: 700, borderRadius: '50%', background: b, right: -220, bottom: -300 + Math.cos(t / 4) * 40 }} />
    </AbsoluteFill>
  );
};

export const Appear: React.FC<{ at: number; y?: number; x?: number; scale?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  at,
  y = 40,
  x = 0,
  scale = 0.92,
  style,
  children,
}) => {
  const t = useT();
  const p = pop(t, at);
  return (
    <div style={{ opacity: Math.min(1, p * 1.5), transform: `translate(${(1 - p) * x}px, ${(1 - p) * y}px) scale(${scale + (1 - scale) * p})`, ...style }}>
      {children}
    </div>
  );
};

/** Big headline whose words pop in one after another. */
export const Words: React.FC<{ text: string; at: number; step?: number; size?: number; color?: string; weight?: number; style?: React.CSSProperties; highlight?: Record<string, string> }> = ({
  text,
  at,
  step = 0.09,
  size = 72,
  color,
  weight = 700,
  style,
  highlight = {},
}) => {
  const t = useT();
  return (
    <div style={{ fontSize: size, fontWeight: weight, lineHeight: 1.12, letterSpacing: -1, color, ...style }}>
      {text.split(' ').map((w, i) => {
        const p = pop(t, at + i * step, 12);
        const key = w.replace(/[.,!?…“”"]/g, '');
        return (
          <span
            key={i}
            style={{ display: 'inline-block', marginRight: size * 0.24, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * size * 0.5}px)`, color: highlight[key] ?? undefined }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const Eyebrow: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = C.accentDark, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 600, color, letterSpacing: 1, textTransform: 'uppercase', ...style }}>
    <span style={{ width: 34, height: 4, borderRadius: 4, background: C.accent }} />
    {children}
  </div>
);

export const Pill: React.FC<{ bg: string; color: string; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ bg, color, children, size = 22, style }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: bg, color, borderRadius: 999, padding: `${size * 0.35}px ${size * 0.8}px`, fontSize: size, fontWeight: 700, ...style }}>
    {children}
  </span>
);

export const Card: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: C.surface, borderRadius: 28, border: `2px solid ${C.border}`, boxShadow: '0 18px 40px rgba(28,40,32,0.08)', padding: 28, ...style }}>{children}</div>
);

export const Footnote: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <div style={{ position: 'absolute', right: 60, top: 24, fontSize: 19, color: dark ? 'rgba(255,255,255,0.55)' : C.muted, fontWeight: 600 }}>{children}</div>
);

/* ------------------------------------------------------------ phone + chat */

export const Phone: React.FC<{ w?: number; h?: number; children: React.ReactNode; style?: React.CSSProperties; screen?: string }> = ({
  w = 380,
  h = 780,
  children,
  style,
  screen = C.surface,
}) => (
  <div style={{ width: w, height: h, borderRadius: 58, background: C.text, padding: 14, boxShadow: '0 30px 60px rgba(0,0,0,0.25)', position: 'relative', ...style }}>
    <div style={{ width: '100%', height: '100%', borderRadius: 46, background: screen, overflow: 'hidden', position: 'relative' }}>
      <div style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', width: 110, height: 28, borderRadius: 20, background: C.text, zIndex: 5 }} />
      {children}
    </div>
  </div>
);

/** Text that types itself out between `at` and `at + dur`. */
export const Typed: React.FC<{ text: string; at: number; dur: number; caret?: boolean; style?: React.CSSProperties }> = ({ text, at, dur, caret, style }) => {
  const t = useT();
  const n = Math.floor(ramp(t, at, at + dur, Easing.linear) * text.length);
  const blink = Math.floor(t * 2.2) % 2 === 0;
  return (
    <span style={style}>
      {Array.from(text).slice(0, n).join('')}
      {caret && <span style={{ opacity: blink ? 1 : 0, color: C.primary }}>|</span>}
    </span>
  );
};

export const Bubble: React.FC<{ side: 'user' | 'agent'; at: number; children: React.ReactNode; size?: number; maxWidth?: number }> = ({ side, at, children, size = 26, maxWidth = 560 }) => {
  const t = useT();
  const p = pop(t, at);
  const user = side === 'user';
  return (
    <div style={{ display: 'flex', justifyContent: user ? 'flex-end' : 'flex-start', opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 24}px) scale(${0.9 + 0.1 * p})`, transformOrigin: user ? 'right bottom' : 'left bottom' }}>
      <div
        style={{
          maxWidth,
          padding: `${size * 0.55}px ${size * 0.8}px`,
          borderRadius: 28,
          borderBottomRightRadius: user ? 8 : 28,
          borderBottomLeftRadius: user ? 28 : 8,
          background: user ? C.primary : C.surface,
          color: user ? '#fff' : C.text,
          border: user ? 'none' : `2px solid ${C.border}`,
          fontSize: size,
          lineHeight: 1.35,
          fontWeight: 500,
          boxShadow: '0 10px 24px rgba(28,40,32,0.08)',
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Voice bars that move while `active`. */
export const Wave: React.FC<{ active: boolean; color?: string; bars?: number; h?: number; w?: number }> = ({ active, color = C.accent, bars = 18, h = 70, w = 8 }) => {
  const t = useT();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: w * 0.7, height: h }}>
      {Array.from({ length: bars }).map((_, i) => {
        const v = active ? 0.25 + 0.75 * Math.abs(Math.sin(t * 9 + i * 0.9) * Math.sin(t * 3.1 + i * 0.37)) : 0.12;
        return <div key={i} style={{ width: w, height: h * v, borderRadius: w, background: color }} />;
      })}
    </div>
  );
};

export const MicOrb: React.FC<{ size?: number; active: boolean; at?: number }> = ({ size = 160, active, at = 0 }) => {
  const t = useT();
  const p = pop(t, at, 10);
  return (
    <div style={{ position: 'relative', width: size, height: size, transform: `scale(${p})` }}>
      {active &&
        [0, 0.6, 1.2].map((d) => {
          const k = ((t + d) % 1.8) / 1.8;
          return <div key={d} style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `4px solid ${C.accent}`, transform: `scale(${1 + k * 0.9})`, opacity: 1 - k }} />;
        })}
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: active ? C.sos : C.primary, display: 'grid', placeItems: 'center', boxShadow: '0 18px 40px rgba(229,56,59,0.35)' }}>
        <Mic color="#fff" size={size * 0.42} strokeWidth={2.4} />
      </div>
    </div>
  );
};

export const CheckRow: React.FC<{ at: number; label: string; sub?: string; size?: number; dark?: boolean; tick?: boolean }> = ({ at, label, sub, size = 28, dark, tick = true }) => {
  const t = useT();
  const p = pop(t, at);
  const done = ramp(t, at + 0.25, at + 0.5);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * -30}px)` }}>
      <div style={{ width: size * 1.4, height: size * 1.4, borderRadius: '50%', flexShrink: 0, background: done > 0.5 ? C.success : 'transparent', border: `3px solid ${done > 0.5 ? C.success : C.border}`, display: 'grid', placeItems: 'center' }}>
        <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 24 24">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - done)} />
        </svg>
      </div>
      <div>
        <div style={{ fontSize: size, fontWeight: 600, color: dark ? '#fff' : C.text }}>{label}</div>
        {sub && <div style={{ fontSize: size * 0.7, color: dark ? 'rgba(255,255,255,0.6)' : C.muted, marginTop: 2 }}>{sub}</div>}
      </div>
      {tick && <Sfx name="tick" at={at + 0.3} volume={0.45} />}
    </div>
  );
};

/** Counts from `from` to `to` between `at` and `at + dur`. */
export const Counter: React.FC<{ from?: number; to: number; at: number; dur?: number; decimals?: number; suffix?: string; prefix?: string; style?: React.CSSProperties }> = ({
  from = 0,
  to,
  at,
  dur = 1.2,
  decimals = 0,
  suffix = '',
  prefix = '',
  style,
}) => {
  const t = useT();
  const v = from + (to - from) * ramp(t, at, at + dur);
  return (
    <span style={style}>
      {prefix}
      {v.toFixed(decimals)}
      {suffix}
    </span>
  );
};

/* ------------------------------------------------------------ map pieces */

/** A flat city map: blocks, roads, a park and a river. Deterministic so every frame matches. */
export const FlatMap: React.FC<{ w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, style, children }) => {
  const cols = 7;
  const rows = 5;
  const bw = w / cols;
  const bh = h / rows;
  return (
    <div style={{ position: 'relative', width: w, height: h, background: C.map, overflow: 'hidden', borderRadius: 32, ...style }}>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: cols * rows }).map((_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const park = (c === 2 && r === 3) || (c === 5 && r === 1);
          return <rect key={i} x={c * bw + 14} y={r * bh + 14} width={bw - 28} height={bh - 28} rx={14} fill={park ? C.park : C.block} />;
        })}
        <path d={`M -20 ${h * 0.78} C ${w * 0.3} ${h * 0.62}, ${w * 0.55} ${h * 0.98}, ${w + 20} ${h * 0.72}`} stroke={C.water} strokeWidth={34} fill="none" />
        <path d={`M ${w * 0.08} -10 L ${w * 0.92} ${h + 10}`} stroke={C.road} strokeWidth={18} />
      </svg>
      {children}
    </div>
  );
};

export const Pin: React.FC<{ x: number; y: number; color: string; icon: React.ReactNode; at: number; size?: number; label?: string }> = ({ x, y, color, icon, at, size = 64, label }) => {
  const t = useT();
  const p = pop(t, at, 9);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size * 1.25, transform: `scale(${p})`, transformOrigin: 'bottom center', opacity: p > 0.01 ? 1 : 0 }}>
      <div style={{ width: size, height: size, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: color, display: 'grid', placeItems: 'center', boxShadow: '0 10px 18px rgba(0,0,0,0.18)' }}>
        <div style={{ transform: 'rotate(45deg)', display: 'grid', placeItems: 'center' }}>{icon}</div>
      </div>
      {label && (
        <div style={{ position: 'absolute', top: size * 1.1, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: C.surface, borderRadius: 12, padding: '4px 10px', fontSize: 18, fontWeight: 600, color: C.text, boxShadow: '0 6px 14px rgba(0,0,0,0.1)' }}>
          {label}
        </div>
      )}
    </div>
  );
};

/** Simple flat person: head + body, optional hair colour. */
export const Person: React.FC<{ skin?: string; shirt: string; hair?: string; size?: number; style?: React.CSSProperties }> = ({ skin = '#c98b62', shirt, hair = '#2b211b', size = 120, style }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 100 125" style={style}>
    <path d="M14 125 C14 86 30 74 50 74 C70 74 86 86 86 125 Z" fill={shirt} />
    <circle cx="50" cy="44" r="24" fill={skin} />
    <path d="M26 42 C26 22 40 16 52 16 C66 16 76 26 74 42 C68 32 56 30 44 32 C36 33 30 36 26 42 Z" fill={hair} />
  </svg>
);

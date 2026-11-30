import {
  Ambulance,
  Building2,
  CirclePlay,
  Cloud,
  Droplet,
  Globe,
  GraduationCap,
  HandCoins,
  Handshake,
  HeartPulse,
  Hospital,
  Landmark,
  Languages,
  Megaphone,
  Mic,
  Phone,
  Rocket,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  Target,
  Users,
} from 'lucide-react';
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, Person } from '../ui';
import { AUTHOR, COLLEGE, EMAIL, GITHUB_URL, linksOn, LIVE_URL, VIDEO_URL } from './data';
import { Bars, Box, Bullets, GithubIcon, IconTile, LinkPill, Mark, Slide, Stat, Tag } from './kit';

const short = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '');

/* ============================================================ 11 · models & tech */

const STACK: { l: string; w: string; c: string; free?: boolean }[] = [
  { l: 'Speech-to-text', w: 'Browser Web Speech API (Chrome, Edge, Safari)', c: '₹0', free: true },
  { l: 'Clean-up', w: 'HelpMe algorithm: fillers + self-corrections · 20 tests', c: '₹0', free: true },
  { l: 'Agent brain', w: 'Rule-based engine, no LLM: 13 emergencies, blood matching', c: '₹0', free: true },
  { l: 'Spoken replies', w: 'Browser speechSynthesis, one voice per language', c: '₹0', free: true },
  { l: 'Places data', w: 'OpenStreetMap via Overpass + offline snapshot', c: '₹0', free: true },
  { l: 'Maps & routes', w: 'MapLibre GL · Google Maps deep links', c: '₹0', free: true },
  { l: 'Optional voice', w: 'Wispr Flow API (ready) · Gnani Prisma / Timbre (fallback)', c: 'usage-based' },
  { l: 'Build tools', w: 'Claude Code + Wispr Flow (dictation, Notetaker MCP)', c: 'subscription' },
];

export const S11: React.FC = () => (
  <Slide n={11} eyebrow="Models & technology used" title="₹0 AI cost per emergency, by design">
    <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 34, height: '100%' }}>
      <div style={{ borderRadius: 28, overflow: 'hidden', border: `2px solid ${C.border}`, background: '#fff', alignSelf: 'start' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '230px 1fr 170px', background: C.primary, color: '#fff', fontSize: 21, fontWeight: 700 }}>
          <div style={{ padding: '14px 22px' }}>Layer</div>
          <div style={{ padding: '14px 10px' }}>What HelpMe uses</div>
          <div style={{ padding: '14px 10px' }}>Runtime cost</div>
        </div>
        {STACK.map((s, k) => (
          <div key={s.l} style={{ display: 'grid', gridTemplateColumns: '230px 1fr 170px', alignItems: 'center', background: k % 2 ? C.bg : '#fff', fontSize: 22 }}>
            <div style={{ padding: '14px 22px', fontWeight: 700 }}>{s.l}</div>
            <div style={{ padding: '14px 10px' }}>{s.w}</div>
            <div style={{ padding: '14px 10px', fontWeight: 700, color: s.free ? C.success : C.accentDark }}>{s.c}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Box style={{ background: C.primary, color: '#fff', border: 'none' }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: C.accent }}>Why no LLM at runtime?</div>
          <div style={{ marginTop: 14 }}>
            <Bullets
              dark
              size={24}
              items={['Instant: no network round trip to a model', 'Never invents medical advice; first aid is fixed, reviewed text', 'No per-token bill, no model outage', 'Works offline once loaded']}
            />
          </div>
        </Box>
        <Box>
          <div style={{ fontSize: 26, fontWeight: 700 }}>Stack</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
            {['React 19', 'TypeScript', 'Vite', 'Tailwind', 'Zustand', 'MapLibre', 'Node + Express', 'OpenStreetMap', 'Remotion (video)', 'ElevenLabs (video voices)'].map((t) => (
              <Tag key={t} bg={C.soft} fg={C.primary} size={20}>
                {t}
              </Tag>
            ))}
          </div>
        </Box>
      </div>
    </div>
  </Slide>
);

/* ============================================================ 12 · addressable market */

export const S12: React.FC = () => (
  <Slide n={12} eyebrow="Addressable market" title="Every Indian with a phone is one emergency away" sources="IAMAI-Kantar Internet in India 2024 · Counterpoint 2025 · IMARC India Ambulance Services 2024 · Companies Act 2013 §135">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.05fr', gap: 40, height: '100%' }}>
      <div style={{ position: 'relative' }}>
        {[
          { d: 680, bg: C.soft, c: C.primary, t: 'TAM', n: '886M', s: 'internet users · 98% use Indic languages', top: 0 },
          { d: 470, bg: '#d6e7d9', c: C.primary, t: 'SAM', n: '740M+', s: 'smartphones with a mic + browser', top: 210 },
          { d: 250, bg: C.primary, c: C.accent, t: 'SOM', n: '5M', s: 'users · Delhi NCR + 10 Hindi-belt cities (3-yr target)', top: 430 },
        ].map((r) => (
          <div key={r.t} style={{ position: 'absolute', left: (680 - r.d) / 2 + 20, top: r.top + (r.t === 'TAM' ? 0 : 0), width: r.d, height: r.d, borderRadius: '50%', background: r.bg, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: r.t === 'SOM' ? 46 : 34, boxSizing: 'border-box', color: r.t === 'SOM' ? '#fff' : C.text }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: r.c, letterSpacing: 2 }}>{r.t}</div>
            <div style={{ fontSize: r.t === 'SOM' ? 64 : 70, fontWeight: 700, lineHeight: 1, color: r.t === 'SOM' ? C.accent : C.primary }}>{r.n}</div>
            <div style={{ fontSize: r.t === 'SOM' ? 18 : 21, textAlign: 'center', width: r.d * 0.72, marginTop: 6 }}>{r.s}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 30, fontWeight: 700 }}>Who pays: money already in the system</div>
        {[
          { i: Ambulance, n: '$5.2B → $9.7B', t: 'India ambulance services market, 2024 → 2033 (6.4% CAGR)' },
          { i: Droplet, n: '14.6M units', t: 'blood needed a year → tools for blood banks & donor NGOs' },
          { i: Hospital, n: 'Hospitals', t: 'emergency inflow → verified listing + request dashboard' },
          { i: Building2, n: 'Employers & insurers', t: 'employee and policyholder safety benefits' },
          { i: HandCoins, n: 'CSR', t: '2% of average net profit, by law, for eligible companies; health is a core area' },
        ].map((x) => (
          <div key={x.n} style={{ display: 'flex', alignItems: 'center', gap: 20, background: '#fff', border: `2px solid ${C.border}`, borderRadius: 24, padding: '14px 22px' }}>
            <IconTile icon={x.i} bg={C.accentSoft} fg={C.accentDark} size={58} />
            <div>
              <div style={{ fontSize: 28, fontWeight: 700, color: C.primary }}>{x.n}</div>
              <div style={{ fontSize: 21, color: C.muted }}>{x.t}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </Slide>
);

/* ============================================================ 13 · business model */

const STREAMS = [
  { i: Hospital, t: 'Hospitals & clinics', w: 'Verified listing + live request dashboard', p: '₹2,999 / facility / month' },
  { i: Ambulance, t: 'Ambulance operators', w: 'Dispatch leads + live tracking', p: '₹20 / completed trip' },
  { i: Droplet, t: 'Blood banks & NGOs', w: 'Donor network + request tools', p: '₹999 / month · free for govt banks' },
  { i: Building2, t: 'Employers & insurers', w: 'SOS benefit for members', p: '₹10 / member / month' },
  { i: Landmark, t: 'Government (108 / 102, ABDM)', w: 'Voice intake for state helplines', p: 'Annual licence' },
  { i: HandCoins, t: 'CSR partners', w: 'Sponsor city launches + donor drives', p: 'Per city' },
];

export const S13: React.FC = () => (
  <Slide n={13} eyebrow="Business model" title="Free for citizens, paid by institutions">
    <div style={{ display: 'grid', gridTemplateColumns: '1.45fr 1fr', gap: 34, height: '100%' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignContent: 'start' }}>
        {STREAMS.map((s) => (
          <div key={s.t} style={{ background: '#fff', border: `2px solid ${C.border}`, borderRadius: 26, padding: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <IconTile icon={s.i} bg={C.primary} fg={C.accent} size={54} />
              <div style={{ fontSize: 25, fontWeight: 700, lineHeight: 1.15 }}>{s.t}</div>
            </div>
            <div style={{ fontSize: 21, color: C.muted, marginTop: 10 }}>{s.w}</div>
            <div style={{ marginTop: 10 }}>
              <Tag bg={C.accentSoft} fg={C.accentDark} size={21}>
                {s.p}
              </Tag>
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <Box style={{ background: C.sos, color: '#fff', border: 'none', padding: 24 }}>
          <div style={{ fontSize: 30, fontWeight: 700 }}>Citizens never pay</div>
          <div style={{ fontSize: 22, opacity: 0.9, marginTop: 4 }}>No paywall, no ads, no login in an emergency.</div>
        </Box>
        <Box style={{ flex: 1 }}>
          <div style={{ fontSize: 26, fontWeight: 700 }}>Revenue targets (plan, not results)</div>
          <div style={{ marginTop: 18 }}>
            <Bars
              width={590}
              rows={[
                { label: 'Year 1 · 50 hospitals, Delhi', value: 0.18, shown: '₹18 L', color: C.accent },
                { label: 'Year 2 · 300 facilities + 20k members', value: 1.3, shown: '₹1.3 Cr', color: C.accentDark },
                { label: 'Year 3 · 1,200 facilities + 200k members', value: 6.7, shown: '₹6.7 Cr', color: C.primary },
              ]}
            />
          </div>
          <div style={{ fontSize: 18, color: C.muted, marginTop: 16 }}>Prices are hypotheses to test in the pilot.</div>
          <div style={{ height: 2, background: C.border, margin: '20px 0 16px' }} />
          <Bullets
            size={22}
            gap={8}
            items={[
              <>Break-even: <b>~35 hospital plans</b> cover a ₹1 L/month pilot burn</>,
              <>High gross margin: <b>≈ ₹1 cost per request</b>, no AI tokens</>,
              <>One hospital plan pays for <b>~3,000 requests</b></>,
            ]}
          />
        </Box>
      </div>
    </div>
  </Slide>
);

/* ============================================================ 14 · unit economics + usage */

export const S14: React.FC = () => (
  <Slide n={14} eyebrow="Unit economics · usage" title="About ₹1 to run one emergency request" sources="Meta WhatsApp Business rate card, India (utility ₹0.115 + GST) · assumes 8 alerts per request (6 donors + 2 family updates)">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 34 }}>
      <Box>
        <div style={{ fontSize: 28, fontWeight: 700 }}>Cost per request</div>
        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            ['Speech-to-text (browser)', '₹0'],
            ['Clean-up + agent (no LLM)', '₹0'],
            ['Places + map (OpenStreetMap, cached)', '₹0'],
            ['WhatsApp alerts: 8 × ₹0.115', '₹0.92'],
            ['Server + database share', '≈ ₹0.05'],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, padding: '8px 0', borderBottom: `2px dashed ${C.border}` }}>
              <span>{k}</span>
              <b style={{ color: v === '₹0' ? C.success : C.text }}>{v}</b>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 32, fontWeight: 700, marginTop: 6 }}>
            <span>Total</span>
            <span style={{ color: C.accentDark }}>≈ ₹1</span>
          </div>
        </div>
      </Box>
      <Box>
        <div style={{ fontSize: 28, fontWeight: 700 }}>Monthly running cost at scale</div>
        <div style={{ marginTop: 18 }}>
          <Bars
            width={720}
            rows={[
              { label: '10,000 requests', value: 10, shown: '≈ ₹10k', color: C.accent },
              { label: '1,00,000 requests', value: 100, shown: '≈ ₹1 L', color: C.accentDark },
              { label: '10,00,000 requests', value: 1000, shown: '≈ ₹10 L', color: C.primary },
            ]}
          />
        </div>
        <div style={{ marginTop: 18, background: C.soft, borderRadius: 18, padding: '12px 18px', fontSize: 22 }}>
          One hospital plan (₹2,999) covers <b>~3,000 requests</b>. Costs grow linearly, never per AI token.
        </div>
      </Box>
    </div>
    <div style={{ marginTop: 26, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr) 1.3fr', gap: 18 }}>
      {[
        { i: Smartphone, t: '1 · Open', s: 'Any phone browser, no install (PWA)' },
        { i: Mic, t: '2 · Speak', s: 'Or tap a service; voice on every page' },
        { i: HeartPulse, t: '3 · Help moves', s: 'Agent acts, alerts go out, route opens' },
      ].map((x) => (
        <div key={x.t} style={{ display: 'flex', alignItems: 'center', gap: 16, background: C.primary, color: '#fff', borderRadius: 24, padding: '16px 20px' }}>
          <IconTile icon={x.i} bg={C.accent} fg={C.dark} size={56} />
          <div>
            <div style={{ fontSize: 25, fontWeight: 700 }}>{x.t}</div>
            <div style={{ fontSize: 19, opacity: 0.8 }}>{x.s}</div>
          </div>
        </div>
      ))}
      <div style={{ background: C.accentSoft, borderRadius: 24, padding: '14px 22px', fontSize: 21 }}>
        <b>Channels:</b> web app (PWA) · WhatsApp for donors & family · Telegram / SMS fallback · phone-call line next
      </div>
    </div>
  </Slide>
);

/* ============================================================ 15 · dependencies & risks */

type Risk = 'low' | 'med' | 'high';
const DEPS: { d: string; u: string; c: string; r: string; lvl: Risk; m: string }[] = [
  { d: 'Web Speech API (browsers)', u: 'Speech-to-text', c: 'Free', r: 'Vendor-run, needs internet; not in Firefox', lvl: 'med', m: 'Server engines + text box fallback' },
  { d: 'Wispr Flow API', u: 'Premium speech-to-text', c: 'Enterprise, approval-only', r: 'Access not granted yet', lvl: 'med', m: 'Adapter + tests ready; one env switch' },
  { d: 'Gnani Prisma / Timbre', u: 'Optional STT / TTS', c: 'Usage-based', r: 'Single vendor', lvl: 'low', m: 'Off by default; browser voice works' },
  { d: 'LLMs', u: 'None at runtime', c: '₹0', r: 'No model outage or price risk', lvl: 'low', m: 'Rule-based agent by design' },
  { d: 'OpenStreetMap + Overpass', u: 'Hospitals, pharmacies, blood banks', c: 'Free (ODbL)', r: '~10k req/day fair use, 429s, data gaps', lvl: 'med', m: 'Mirrors, server cache, offline snapshot' },
  { d: 'MapLibre + map tiles', u: 'Maps', c: 'Free (open source)', r: 'Tile host limits', lvl: 'low', m: 'Self-host tiles at scale' },
  { d: 'Mapbox Directions (optional)', u: 'Turn-by-turn routes', c: '100k req/mo free, then paid', r: 'Pricing changes', lvl: 'low', m: 'Google Maps deep links (free)' },
  { d: 'WhatsApp Business Platform', u: 'Donor + family alerts', c: '₹0.115 / utility msg + GST', r: 'Template approval, Meta policy', lvl: 'high', m: 'Telegram bot (free) + SMS (~₹0.2)' },
  { d: 'ABDM registries (planned)', u: 'Verified hospitals', c: 'Free (government)', r: 'Approval process', lvl: 'med', m: 'OSM + manual verification first' },
  { d: 'Hosting (Vercel, Render, Postgres)', u: 'App + API', c: '₹0 → ~₹3k/mo in pilot', r: 'Free-tier limits', lvl: 'low', m: 'Stateless API, Docker, portable' },
];

const RISK: Record<Risk, { bg: string; fg: string; t: string }> = {
  low: { bg: '#e3f5ea', fg: C.success, t: 'Low' },
  med: { bg: C.accentSoft, fg: C.accentDark, t: 'Medium' },
  high: { bg: C.sosSoft, fg: C.sos, t: 'High' },
};

export const S15: React.FC = () => (
  <Slide n={15} eyebrow="Third-party dependencies" title="Voice providers, models and APIs: cost and risk" sources="Meta WhatsApp pricing (India, 2026) · OSM wiki: Overpass API usage policy · Mapbox pricing · MDN: Web Speech API browser support · api-docs.wisprflow.ai">
    <div style={{ borderRadius: 26, overflow: 'hidden', border: `2px solid ${C.border}`, background: '#fff', marginTop: -24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1.15fr 1.15fr 1.6fr 0.65fr 1.55fr', background: C.primary, color: '#fff', fontSize: 19, fontWeight: 700 }}>
        {['Dependency', 'Used for', 'Cost', 'Availability risk', 'Level', 'Mitigation'].map((h) => (
          <div key={h} style={{ padding: '12px 14px' }}>
            {h}
          </div>
        ))}
      </div>
      {DEPS.map((d, k) => (
        <div key={d.d} style={{ display: 'grid', gridTemplateColumns: '1.35fr 1.15fr 1.15fr 1.6fr 0.65fr 1.55fr', alignItems: 'center', background: k % 2 ? C.bg : '#fff', fontSize: 19, lineHeight: 1.25 }}>
          <div style={{ padding: '10px 14px', fontWeight: 700 }}>{d.d}</div>
          <div style={{ padding: '10px 14px' }}>{d.u}</div>
          <div style={{ padding: '10px 14px' }}>{d.c}</div>
          <div style={{ padding: '10px 14px', color: C.muted }}>{d.r}</div>
          <div style={{ padding: '10px 10px' }}>
            <Tag bg={RISK[d.lvl].bg} fg={RISK[d.lvl].fg} size={17}>
              {RISK[d.lvl].t}
            </Tag>
          </div>
          <div style={{ padding: '10px 14px' }}>{d.m}</div>
        </div>
      ))}
    </div>
  </Slide>
);

/* ============================================================ 16 · go-to-market */

const PHASES = [
  { w: 'Dec 2026 – Feb 2027', t: 'Pilot · North Delhi', i: Target, pts: ['Rohini + Pitampura', '5 hospitals, 3 blood banks, 2 ambulance operators', 'Student donors via college NSS / NCC'], goal: '1,000 users · 200 donors' },
  { w: 'Mar – Aug 2027', t: 'Delhi NCR', i: Megaphone, pts: ['50 paying hospitals', 'WhatsApp alerts live', 'QR posters at pharmacies, RWAs, ER desks'], goal: '50k users · ₹18 L ARR' },
  { w: 'Sep 2027 – Mar 2028', t: 'Hindi belt', i: Rocket, pts: ['10 cities: Jaipur, Lucknow, Patna, Bhopal…', 'Phone-call line for feature phones', 'Employer + insurer pilots'], goal: '1M users · 300 facilities' },
  { w: '2028 +', t: 'States', i: Landmark, pts: ['Voice intake for 108 / 102', 'ABDM facility registry', '10+ Indian languages'], goal: 'State contracts' },
];

export const S16: React.FC = () => (
  <Slide n={16} eyebrow="Go-to-market plan" title="Win one city, then copy-paste">
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
      {PHASES.map((p, k) => (
        <div key={p.t} style={{ background: k === 0 ? C.primary : '#fff', color: k === 0 ? '#fff' : C.text, border: k === 0 ? 'none' : `2px solid ${C.border}`, borderRadius: 28, padding: 24, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <IconTile icon={p.i} bg={k === 0 ? C.accent : C.soft} fg={k === 0 ? C.dark : C.primary} size={54} />
            <span style={{ fontSize: 19, fontWeight: 700, color: k === 0 ? C.accent : C.accentDark }}>{p.w}</span>
          </div>
          <div style={{ fontSize: 31, fontWeight: 700, marginTop: 12 }}>{p.t}</div>
          <div style={{ marginTop: 10, flex: 1 }}>
            <Bullets size={21} gap={8} dark={k === 0} items={p.pts} />
          </div>
          <div style={{ marginTop: 14, background: k === 0 ? 'rgba(255,255,255,0.12)' : C.accentSoft, borderRadius: 16, padding: '10px 14px', fontSize: 20, fontWeight: 700 }}>🎯 {p.goal}</div>
        </div>
      ))}
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 20, marginTop: 22 }}>
      <Box style={{ padding: 22 }}>
        <div style={{ fontSize: 25, fontWeight: 700 }}>Channels</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
          {['College blood drives (NSS / NCC)', 'QR at hospital ER desks', 'RWA + WhatsApp communities', 'Pharmacies + ASHA workers', 'CSR partners', 'Scaler × Wispr community'].map((t) => (
            <Tag key={t} bg={C.soft} fg={C.primary} size={20}>
              {t}
            </Tag>
          ))}
        </div>
      </Box>
      <Box style={{ padding: 22 }}>
        <div style={{ fontSize: 25, fontWeight: 700 }}>KPIs we track</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
          {['First action < 10 s', '% requests fulfilled', 'Donor accept rate', 'Weekly active donors', 'Cost / request ≤ ₹1'].map((t) => (
            <Tag key={t} bg={C.accentSoft} fg={C.accentDark} size={20}>
              {t}
            </Tag>
          ))}
        </div>
      </Box>
    </div>
  </Slide>
);

/* ============================================================ 17 · scale + roadmap */

const ROAD = [
  { q: 'Q1 2027', pts: ['Wispr Flow API live (on approval)', 'Real WhatsApp alerts', 'Installable PWA, offline shell'] },
  { q: 'Q2 2027', pts: ['Phone-call line (voice agent)', 'Tamil, Bengali, Marathi', 'Hospital dashboard v1'] },
  { q: 'Q3 2027', pts: ['Live bed + blood stock', 'Ambulance fleet GPS', 'Employer SOS benefit'] },
  { q: 'Q4 2027', pts: ['Streaming voice (Flow WebSocket)', '10 cities', 'ABDM facility registry'] },
  { q: '2028', pts: ['108 / 102 state integration', '10+ languages', 'Insurer partnerships'] },
];

export const S17: React.FC = () => (
  <Slide n={17} eyebrow="Scale · product roadmap" title="Built to scale city by city, language by language">
    <div style={{ position: 'relative', height: 360 }}>
      <div style={{ position: 'absolute', left: 30, right: 30, top: 44, height: 10, borderRadius: 6, background: '#dfe6da' }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 18, position: 'relative' }}>
        {ROAD.map((r, k) => (
          <div key={r.q} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span style={{ width: 96, height: 96, borderRadius: '50%', background: k === 0 ? C.accent : C.primary, color: k === 0 ? C.dark : '#fff', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 700, border: '7px solid #fff', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', textAlign: 'center', lineHeight: 1.1 }}>
              {r.q.split(' ').map((s) => (
                <span key={s}>
                  {s}
                  <br />
                </span>
              ))}
            </span>
            <div style={{ marginTop: 14, background: '#fff', border: `2px solid ${C.border}`, borderRadius: 24, padding: '16px 18px', width: '100%', boxSizing: 'border-box' }}>
              <Bullets size={21} gap={8} items={r.pts} />
            </div>
          </div>
        ))}
      </div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18, marginTop: 22 }}>
      {[
        { i: Languages, t: 'Languages', s: 'New language = dictionary + browser locale' },
        { i: Building2, t: 'New city in a day', s: 'OSM ingest script + offline snapshot' },
        { i: Cloud, t: 'Flat cost', s: 'Stateless API · ≈ ₹1 per request' },
        { i: Phone, t: 'Beyond smartphones', s: 'Same agent behind a phone number' },
      ].map((x) => (
        <div key={x.t} style={{ display: 'flex', gap: 16, alignItems: 'center', background: C.primary, color: '#fff', borderRadius: 24, padding: '18px 20px' }}>
          <IconTile icon={x.i} bg={C.accent} fg={C.dark} size={56} />
          <div>
            <div style={{ fontSize: 25, fontWeight: 700 }}>{x.t}</div>
            <div style={{ fontSize: 19, opacity: 0.8 }}>{x.s}</div>
          </div>
        </div>
      ))}
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, marginTop: 20 }}>
      <Stat n="≈ ₹1" label="per request at 10k or 10 lakh requests a month" size={62} style={{ padding: 22 }} />
      <Stat n="0" label="GPUs or model servers to run" size={62} style={{ padding: 22 }} />
      <Stat n="1 → 10 → 28" label="Delhi → 10 cities → every state (2028+)" size={62} style={{ padding: 22 }} />
    </div>
  </Slide>
);

/* ============================================================ 18 · traction + proof */

export const S18: React.FC = () => {
  const [l, v, g] = linksOn(18);
  return (
    <Slide n={18} eyebrow="Traction · what is built" title="Working product, built in the hackathon">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 }}>
        {[
          ['13', 'emergency types'],
          ['5', 'pages with voice'],
          ['26', 'automated tests'],
          ['163', 'real places offline'],
          ['35+', 'small commits'],
          ['2:44', 'demo video'],
        ].map(([n, l]) => (
          <Stat key={l} n={n} label={l} size={66} style={{ padding: 22 }} />
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, marginTop: 22 }}>
        <Box style={{ padding: 22 }}>
          <div style={{ fontSize: 25, fontWeight: 700, color: C.success }}>Live today</div>
          <div style={{ marginTop: 10 }}>
            <Bullets size={21} gap={6} color={C.success} items={['Voice + clean-up + agent', 'Real OSM hospitals, pharmacies, blood banks', 'Routes, first aid, 3 languages']} />
          </div>
        </Box>
        <Box style={{ padding: 22 }}>
          <div style={{ fontSize: 25, fontWeight: 700, color: C.accentDark }}>Demo (clearly labelled)</div>
          <div style={{ marginTop: 10 }}>
            <Bullets size={21} gap={6} items={['Donors and ambulances', 'WhatsApp messages', 'Aadhaar / selfie steps (samples)']} />
          </div>
        </Box>
        <Box style={{ padding: 22 }}>
          <div style={{ fontSize: 25, fontWeight: 700 }}>Pilot targets (first 90 days)</div>
          <div style={{ marginTop: 10 }}>
            <Bullets size={21} gap={6} items={['1,000 users · 200 donors', 'First action < 10 s', '5 hospitals onboarded']} />
          </div>
        </Box>
      </div>
      <Box style={{ marginTop: 22, padding: 22, display: 'flex', alignItems: 'center', gap: 22, background: C.dark, border: 'none', color: '#fff' }}>
        <div style={{ fontSize: 25, fontWeight: 700, color: C.accent, whiteSpace: 'nowrap' }}>Verify in 2 minutes</div>
        <div style={{ fontFamily: 'Consolas, monospace', fontSize: 22, background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: '10px 16px', whiteSpace: 'nowrap' }}>
          git clone … && npm install && npm run dev
        </div>
        <div style={{ fontSize: 22, opacity: 0.85 }}>then open /evaluation · npm test → 20 passing</div>
      </Box>
      <LinkPill x={l.x - 90} y={l.y - 250} w={l.w} h={l.h} icon={Globe} label="Try it live" sub={short(LIVE_URL)} filled />
      <LinkPill x={v.x - 90} y={v.y - 250} w={v.w} h={v.h} icon={CirclePlay} label="Watch the demo" sub={short(VIDEO_URL)} />
      <LinkPill x={g.x - 90} y={g.y - 250} w={g.w} h={g.h} icon={GithubIcon} label="Read the code" sub={short(GITHUB_URL)} />
    </Slide>
  );
};

/* ============================================================ 19 · team + ask */

export const S19: React.FC = () => (
  <Slide n={19} eyebrow="Team · the ask" title="Help us take it to the first 1,000 families">
    <div style={{ display: 'grid', gridTemplateColumns: '0.9fr 1.1fr', gap: 34, height: '100%' }}>
      <Box style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <div style={{ width: 230, height: 230, borderRadius: '50%', background: C.soft, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden' }}>
          <Person shirt={C.primary} size={190} />
        </div>
        <div style={{ fontSize: 46, fontWeight: 700, marginTop: 20 }}>{AUTHOR}</div>
        <div style={{ fontSize: 25, color: C.accentDark, fontWeight: 700 }}>Founder · full-stack + product</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 23, color: C.muted, marginTop: 10 }}>
          <GraduationCap size={26} /> {COLLEGE}
        </div>
        <div style={{ marginTop: 22, background: C.accentSoft, borderRadius: 20, padding: '14px 20px', fontSize: 22 }}>
          Built HelpMe solo, by voice: Wispr Flow + Claude Code
        </div>
        <div style={{ marginTop: 18, textAlign: 'left', alignSelf: 'stretch', padding: '0 12px' }}>
          <Bullets
            size={21}
            gap={6}
            items={['Started as BloodNearby, a voice agent to find blood donors', 'Grew it into HelpMe after seeing families lose minutes in emergencies']}
          />
        </div>
        <div style={{ fontSize: 20, color: C.muted, marginTop: 14 }}>{EMAIL}</div>
      </Box>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 30, fontWeight: 700 }}>The ask</div>
        {[
          { i: Mic, t: 'Wispr Flow API access', s: 'In-app Flow transcription with conversation context' },
          { i: Hospital, t: 'Pilot partners in North Delhi', s: '5 hospitals, 3 blood banks, 2 ambulance operators' },
          { i: ShieldCheck, t: 'Healthcare + compliance mentors', s: 'ABDM integration, DPDP Act 2023, clinical review of first aid' },
          { i: Handshake, t: 'Credits for the pilot', s: 'Cloud + WhatsApp Business messaging' },
        ].map((x) => (
          <div key={x.t} style={{ display: 'flex', alignItems: 'center', gap: 20, background: '#fff', border: `2px solid ${C.border}`, borderRadius: 24, padding: '18px 22px' }}>
            <IconTile icon={x.i} bg={C.primary} fg={C.accent} size={62} />
            <div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{x.t}</div>
              <div style={{ fontSize: 21, color: C.muted }}>{x.s}</div>
            </div>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
          {[Users, Stethoscope, Droplet].map((I, k) => (
            <Tag key={k} bg={C.soft} fg={C.primary} size={19}>
              <I size={18} /> {['for families', 'for doctors', 'for donors'][k]}
            </Tag>
          ))}
        </div>
      </div>
    </div>
  </Slide>
);

/* ============================================================ 20 · thank you */

export const S20: React.FC = () => {
  const [l, v, g] = linksOn(20);
  const qr = (r: typeof v, file: string, t: string, s: string, Icon: React.ComponentType<{ size?: number }>) => (
    <div style={{ position: 'absolute', left: r.x - 90, top: r.y - 250, width: r.w, height: r.h, background: '#fff', borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 24, boxSizing: 'border-box', color: C.text }}>
      <Img src={staticFile(file)} style={{ width: 290, height: 290 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 28, fontWeight: 700, marginTop: 10 }}>
        <Icon size={28} /> {t}
      </div>
      <div style={{ fontSize: 18, color: C.muted }}>{s}</div>
    </div>
  );
  return (
    <Slide n={20} dark>
      <div style={{ position: 'absolute', left: 0, right: 0, top: -150, textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 24 }}>
          <span style={{ width: 120, height: 120, borderRadius: '50%', background: C.accent, display: 'grid', placeItems: 'center' }}>
            <HeartPulse size={70} color={C.dark} strokeWidth={2.3} />
          </span>
          <span style={{ fontSize: 130, fontWeight: 700, letterSpacing: -4 }}>
            HelpMe<span style={{ color: C.accent }}>.</span>
          </span>
        </div>
        <div style={{ fontSize: 58, fontWeight: 700, color: C.accent, marginTop: 10 }}>Madad, bas ek sentence door.</div>
        <div style={{ fontSize: 26, color: 'rgba(255,255,255,0.75)', marginTop: 10 }}>
          {AUTHOR} · {COLLEGE} · {EMAIL}
        </div>
      </div>
      {qr(l, 'deck/qr-live.svg', 'Try it live', short(LIVE_URL), Globe)}
      {qr(v, 'deck/qr-video.svg', 'Watch the demo', short(VIDEO_URL), CirclePlay)}
      {qr(g, 'deck/qr-github.svg', 'Source on GitHub', short(GITHUB_URL), GithubIcon)}
    </Slide>
  );
};

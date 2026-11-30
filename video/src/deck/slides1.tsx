import {
  Ambulance,
  ArrowRight,
  AudioLines,
  Brain,
  Briefcase,
  CirclePlay,
  Globe,
  Clock,
  Code,
  Droplet,
  FileText,
  Hand,
  HeartPulse,
  Hospital,
  Languages,
  Map as MapIcon,
  MessageCircle,
  Mic,
  NotebookPen,
  Phone,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Volume2,
  Wallet,
} from 'lucide-react';
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C } from '../ui';
import { Person } from '../ui';
import { AUTHOR, COLLEGE, GITHUB_URL, linksOn, LIVE_URL, VIDEO_URL } from './data';
import { Bars, Box, Bullets, GithubIcon, IconTile, LinkPill, Mark, Slide, Stat, Tag } from './kit';

const short = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '');

/* ============================================================ 1 · cover */

export const S1: React.FC = () => {
  const [l, v, g] = linksOn(1);
  return (
    <Slide n={1} dark>
      <div style={{ position: 'absolute', left: 30, top: -150, width: 1000 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <Tag bg="rgba(245,166,35,0.15)" fg={C.accent}>
            India Runs on Voice · Scaler × Wispr
          </Tag>
          <Tag bg="rgba(255,255,255,0.08)" fg="#fff">
            Healthcare track · Pitch deck
          </Tag>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginTop: 48 }}>
          <span style={{ width: 150, height: 150, borderRadius: '50%', background: C.accent, display: 'grid', placeItems: 'center' }}>
            <HeartPulse size={86} color={C.dark} strokeWidth={2.3} />
          </span>
          <span style={{ fontSize: 170, fontWeight: 700, letterSpacing: -5, lineHeight: 1 }}>
            HelpMe<span style={{ color: C.accent }}>.</span>
          </span>
        </div>
        <div style={{ fontSize: 58, fontWeight: 700, lineHeight: 1.15, marginTop: 40 }}>
          Emergency help for India,
          <br />
          <span style={{ color: C.accent }}>one spoken sentence away.</span>
        </div>
        <div style={{ fontSize: 30, color: 'rgba(255,255,255,0.75)', marginTop: 26 }}>Speak in Hindi, English or Hinglish, even mid-panic. HelpMe acts at once.</div>
        <div style={{ fontSize: 28, marginTop: 40 }}>
          <b>{AUTHOR}</b> <span style={{ color: 'rgba(255,255,255,0.65)' }}>· {COLLEGE}</span>
        </div>
      </div>
      <LinkPill {...{ x: l.x - 90, y: l.y - 250, w: l.w, h: l.h }} icon={Globe} label="Try it live" sub={short(LIVE_URL)} filled />
      <LinkPill {...{ x: v.x - 90, y: v.y - 250, w: v.w, h: v.h }} icon={CirclePlay} label="Watch the demo" sub="YouTube · 2:44" dark />
      <LinkPill {...{ x: g.x - 90, y: g.y - 250, w: g.w, h: g.h }} icon={GithubIcon} label="Source code" sub="provanshh/wisprxscalar" dark />

      {/* phone illustration */}
      <div style={{ position: 'absolute', right: 20, top: -170, width: 560, height: 820, borderRadius: 64, background: '#0f1a13', padding: 16 }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 50, background: C.bg, overflow: 'hidden', position: 'relative' }}>
          <div style={{ background: C.primary, color: '#fff', padding: '46px 30px 24px', fontSize: 30, fontWeight: 700 }}>
            HelpMe Agent
            <div style={{ fontSize: 20, color: C.accent, fontWeight: 600 }}>Listening · Hindi / English / Hinglish</div>
          </div>
          <div style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ alignSelf: 'flex-end', background: C.primary, color: '#fff', borderRadius: 26, borderBottomRightRadius: 6, padding: '16px 22px', fontSize: 24, maxWidth: 420 }}>
              B+ blood chahiye, do units, AIIMS hospital mein
            </div>
            {['4 blood banks found nearby', '6 compatible donors alerted', 'Request #964924 is live'].map((s) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', border: `2px solid ${C.border}`, borderRadius: 20, padding: '14px 18px', fontSize: 23, color: C.text }}>
                <Mark v="yes" size={30} /> {s}
              </div>
            ))}
          </div>
          <div style={{ position: 'absolute', bottom: 40, left: '50%', transform: 'translateX(-50%)', width: 130, height: 130, borderRadius: '50%', background: C.sos, display: 'grid', placeItems: 'center', boxShadow: `0 0 0 18px rgba(229,56,59,0.15)` }}>
            <Mic size={60} color="#fff" />
          </div>
        </div>
      </div>
    </Slide>
  );
};

/* ============================================================ 2 · deck roadmap */

const STOPS = [
  { t: 'Problem', s: 'Why typing fails in a panic', p: '03', icon: Hand },
  { t: 'Solution', s: 'One sentence → help moving', p: '05', icon: Mic },
  { t: 'Why only HelpMe', s: 'What nobody else does', p: '08', icon: Sparkles },
  { t: 'Impact + Wispr Flow', s: 'Seconds saved, built by voice', p: '09', icon: HeartPulse },
  { t: 'Market', s: 'TAM · SAM · SOM', p: '12', icon: Smartphone },
  { t: 'Business model', s: 'Free for citizens', p: '13', icon: Wallet },
  { t: 'Dependencies', s: 'Costs + availability risks', p: '15', icon: ShieldCheck },
  { t: 'Go-to-market', s: 'Delhi pilot → states', p: '16', icon: MapIcon },
];

export const S2: React.FC = () => {
  const pts = STOPS.map((_, i) => ({ x: 130 + i * 212, y: i % 2 === 0 ? 290 : 450 }));
  const d = pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `C ${pts[i - 1].x + 110} ${pts[i - 1].y}, ${p.x - 110} ${p.y}, ${p.x} ${p.y}`)).join(' ');
  return (
    <Slide n={2} eyebrow="Roadmap of this deck" title="The pitch, as a roadmap">
      <svg width={1740} height={760} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={d} stroke="#dfe6da" strokeWidth={54} fill="none" strokeLinecap="round" />
        <path d={d} stroke="#fff" strokeWidth={5} fill="none" strokeDasharray="22 20" strokeLinecap="round" />
      </svg>
      {STOPS.map((s, i) => {
        const p = pts[i];
        const above = i % 2 === 0;
        const Icon = s.icon;
        return (
          <div key={s.t} style={{ position: 'absolute', left: p.x - 160, top: p.y - 46, width: 320, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {above && (
              <div style={{ position: 'absolute', bottom: 108, width: 320, textAlign: 'center', whiteSpace: 'nowrap' }}>
                <div style={{ fontSize: 27, fontWeight: 700 }}>{s.t}</div>
                <div style={{ fontSize: 19, color: C.muted, marginTop: 4, marginBottom: 6 }}>{s.s}</div>
                <Tag>slide {s.p}</Tag>
              </div>
            )}
            <span style={{ width: 92, height: 92, borderRadius: '50%', background: i === 0 ? C.sos : C.primary, border: '7px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,0.12)', display: 'grid', placeItems: 'center' }}>
              <Icon size={40} color={i === 0 ? '#fff' : C.accent} />
            </span>
            {!above && (
              <div style={{ position: 'absolute', top: 108, width: 320, textAlign: 'center', whiteSpace: 'nowrap' }}>
                <div style={{ fontSize: 27, fontWeight: 700 }}>{s.t}</div>
                <div style={{ fontSize: 19, color: C.muted, marginTop: 4, marginBottom: 6 }}>{s.s}</div>
                <Tag>slide {s.p}</Tag>
              </div>
            )}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', gap: 18, justifyContent: 'center' }}>
        {['Problem & solution', 'Addressable market', 'Dependencies & risks', 'Go-to-market plan'].map((t) => (
          <Tag key={t} bg={C.primary} fg="#fff" size={22}>
            ✓ {t}
          </Tag>
        ))}
      </div>
    </Slide>
  );
};

/* ============================================================ 3 · problem */

export const S3: React.FC = () => (
  <Slide
    n={3}
    eyebrow="The problem"
    title={
      <>
        In an emergency, every app asks you to <span style={{ color: C.sos }}>type</span>
      </>
    }
    sources="MoRTH 2023 · AIIMS-led expert committee · Cureus 2025 · Govt. of India 2025 · Census 2011"
  >
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, height: 330 }}>
      <Stat n="474" label="road-crash deaths every day in India" src="1,72,890 a year · MoRTH 2023" color={C.sos} />
      <Stat n="~50k" label="deaths a year preventable with timely care" src="AIIMS-led committee" />
      <Stat n="20.6%" label="of patients reach hospital in the golden hour" src="Cureus 2025 study" />
      <Stat n="14.6M" label="blood units India needs every year" src="Govt. of India, 2025" color={C.sos} />
    </div>
    <div style={{ marginTop: 34, fontSize: 30, fontWeight: 700 }}>Why typing fails right when it matters</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, marginTop: 18 }}>
      {[
        { i: Hand, t: 'Hands shake', s: 'Panic → typos, wrong fields' },
        { i: Languages, t: '~89% don’t speak English', s: 'Most apps are English-first' },
        { i: FileText, t: 'Forms & logins', s: 'Dropdowns before help moves' },
        { i: Search, t: 'One app per need', s: 'Ambulance, blood, hospital, all separate' },
      ].map((x) => (
        <div key={x.t} style={{ display: 'flex', gap: 16, alignItems: 'center', background: C.sosSoft, borderRadius: 24, padding: '20px 22px' }}>
          <IconTile icon={x.i} bg={C.sos} size={60} />
          <div>
            <div style={{ fontSize: 25, fontWeight: 700 }}>{x.t}</div>
            <div style={{ fontSize: 20, color: C.muted }}>{x.s}</div>
          </div>
        </div>
      ))}
    </div>
    <div style={{ marginTop: 26, background: C.dark, color: '#fff', borderRadius: 24, padding: '18px 28px', fontSize: 28, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 16 }}>
      <Mic size={30} color={C.accent} /> Our bet: if you can <span style={{ color: C.accent }}>say</span> it, you should get help. No typing, no reading, no forms.
    </div>
  </Slide>
);

/* ============================================================ 4 · why this, why now */

export const S4: React.FC = () => (
  <Slide n={4} eyebrow="Why this · why now" title="5 apps and 10 calls → one sentence" sources="IAMAI-Kantar Internet in India 2024 · Counterpoint Research 2025 · MDN Web Speech API">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, height: '100%' }}>
      <Box>
        <div style={{ fontSize: 30, fontWeight: 700 }}>What a family does today</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 22 }}>
          {[
            { i: Search, t: 'Search “hospital near me” in English' },
            { i: Phone, t: 'Call hospitals one by one for a bed' },
            { i: Ambulance, t: 'Book an ambulance in another app' },
            { i: MessageCircle, t: 'Forward “B+ needed urgently” on WhatsApp' },
            { i: Droplet, t: 'Check a blood bank portal, form by form' },
          ].map((x, k) => (
            <div key={x.t} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ width: 40, fontSize: 26, fontWeight: 700, color: C.muted }}>{k + 1}</span>
              <IconTile icon={x.i} bg={C.sosSoft} fg={C.sos} size={54} />
              <span style={{ fontSize: 26 }}>{x.t}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24, background: C.sos, color: '#fff', borderRadius: 20, padding: '14px 22px', fontSize: 26, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 12 }}>
          <Clock size={28} /> Minutes lost inside the golden hour
        </div>
      </Box>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ fontSize: 30, fontWeight: 700 }}>Why now</div>
        {[
          { n: '886M', t: 'internet users in India (2024), 55% rural' },
          { n: '98%', t: 'of them use the internet in Indic languages' },
          { n: '740M+', t: 'active smartphones: a mic in every pocket' },
          { n: '₹0', t: 'speech recognition already built into Chrome, Edge and Safari' },
        ].map((x) => (
          <div key={x.n} style={{ display: 'flex', alignItems: 'center', gap: 24, background: '#fff', border: `2px solid ${C.border}`, borderRadius: 24, padding: '18px 26px' }}>
            <span style={{ fontSize: 58, fontWeight: 700, color: C.accentDark, minWidth: 210 }}>{x.n}</span>
            <span style={{ fontSize: 26 }}>{x.t}</span>
          </div>
        ))}
      </div>
    </div>
  </Slide>
);

/* ============================================================ 5 · solution */

export const S5: React.FC = () => (
  <Slide n={5} eyebrow="The solution" title="Say one sentence. HelpMe acts.">
    <div style={{ display: 'grid', gridTemplateColumns: '0.95fr 1.05fr', gap: 50, height: '100%' }}>
      <div>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 34, borderBottomRightRadius: 10, padding: '30px 36px', fontSize: 40, fontWeight: 600, lineHeight: 1.3 }}>
          “Papa ko chest pain ho raha hai, saans nahi aa rahi!”
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 20, fontSize: 24, color: C.muted }}>
          <Mic size={28} color={C.sos} /> Spoken in Hinglish, in a panic. No app tour, no form, no login.
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 40 }}>
          {['No typing', 'No forms', 'Hindi · English · Hinglish', 'Acts in seconds', 'Free for citizens'].map((t) => (
            <Tag key={t} bg={C.accentSoft} fg={C.primary} size={26}>
              {t}
            </Tag>
          ))}
        </div>
        <Box style={{ marginTop: 40, background: C.soft, border: 'none' }}>
          <div style={{ fontSize: 28, fontWeight: 700 }}>One agent for every emergency</div>
          <div style={{ fontSize: 23, color: C.muted, marginTop: 8 }}>13 emergency types · blood requests · hospitals · doctors · pharmacies · ambulances</div>
        </Box>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {[
          { i: Ambulance, t: 'Nearest ambulance dispatched', s: 'ETA shown live · family alerted', c: C.sos },
          { i: Hospital, t: 'Nearest hospital alerted', s: 'Route + Google Maps in one tap', c: C.primary },
          { i: Droplet, t: 'Blood banks + compatible donors', s: 'Only donors who can actually give', c: '#b91c1c' },
          { i: Volume2, t: 'First aid read out loud', s: 'In the caller’s own language', c: C.accentDark },
        ].map((x) => (
          <div key={x.t} style={{ display: 'flex', alignItems: 'center', gap: 22, background: '#fff', border: `2px solid ${C.border}`, borderRadius: 26, padding: '20px 26px' }}>
            <IconTile icon={x.i} bg={x.c} size={70} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 30, fontWeight: 700 }}>{x.t}</div>
              <div style={{ fontSize: 22, color: C.muted }}>{x.s}</div>
            </div>
            <Mark v="yes" size={40} />
          </div>
        ))}
      </div>
    </div>
  </Slide>
);

/* ============================================================ 6 · how it works */

const PIPE = [
  { i: Mic, t: 'Speak', s: 'Any language, even mid-panic' },
  { i: AudioLines, t: 'Speech-to-text', s: 'Browser engine · ₹0' },
  { i: Sparkles, t: 'Clean-up', s: 'Fillers out, corrections applied' },
  { i: Brain, t: 'Agent', s: 'Language · task · slots' },
  { i: ShieldCheck, t: 'Act + reply', s: 'Help moves, reply spoken' },
];

export const S6: React.FC = () => (
  <Slide n={6} eyebrow="How it works" title="From messy speech to action in one turn">
    <div style={{ display: 'flex', alignItems: 'stretch', gap: 12 }}>
      {PIPE.map((p, i) => (
        <React.Fragment key={p.t}>
          <div style={{ flex: 1, background: i === 2 ? C.primary : '#fff', color: i === 2 ? '#fff' : C.text, border: i === 2 ? 'none' : `2px solid ${C.border}`, borderRadius: 28, padding: 24 }}>
            <IconTile icon={p.i} bg={i === 2 ? C.accent : C.soft} fg={i === 2 ? C.dark : C.primary} size={64} />
            <div style={{ fontSize: 30, fontWeight: 700, marginTop: 16 }}>{p.t}</div>
            <div style={{ fontSize: 21, opacity: 0.75, marginTop: 4 }}>{p.s}</div>
          </div>
          {i < PIPE.length - 1 && (
            <div style={{ display: 'grid', placeItems: 'center' }}>
              <ArrowRight size={34} color={C.accentDark} />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 30, marginTop: 34 }}>
      <Box>
        <Tag bg="#eef1ea" fg={C.muted}>
          HEARD
        </Tag>
        <div style={{ fontSize: 30, marginTop: 12, lineHeight: 1.45 }}>
          B positive blood chahiye, <s style={{ color: C.sos }}>um,</s> do units, <s style={{ color: C.sos }}>Saroj hospital mein… nahi nahi,</s> AIIMS hospital!
        </div>
        <div style={{ height: 2, background: C.border, margin: '18px 0' }} />
        <Tag bg={C.primary} fg={C.accent}>
          AGENT READS
        </Tag>
        <div style={{ fontSize: 32, fontWeight: 700, marginTop: 12 }}>B positive blood chahiye, do units, AIIMS hospital mein</div>
        <div style={{ display: 'flex', gap: 14, marginTop: 18 }}>
          {['Group: B+', 'Units: 2', 'Hospital: AIIMS'].map((s) => (
            <Tag key={s} bg={C.accentSoft} fg={C.primary} size={23}>
              ✓ {s}
            </Tag>
          ))}
        </div>
      </Box>
      <Box style={{ background: C.soft, border: 'none' }}>
        <div style={{ fontSize: 28, fontWeight: 700 }}>Inside the agent</div>
        <div style={{ marginTop: 16 }}>
          <Bullets
            size={24}
            items={[
              'Rule-based, not an LLM: instant and never invents medical advice',
              '13 emergency types with spoken first aid',
              'Blood compatibility table (O− gives to all)',
              'Sticky language: Hindi, English or Hinglish',
              'Act first, ask later: no confirmation loops',
            ]}
          />
        </div>
      </Box>
    </div>
  </Slide>
);

/* ============================================================ 7 · product tour */

const SHOTS = [
  { f: 'deck/shot-cleanup.png', t: 'Panic-proof voice', s: 'Ums dropped, corrections applied' },
  { f: 'deck/shot-sos.png', t: 'SOS agent', s: 'Ambulance, hospital, first aid' },
  { f: 'deck/shot-blood.png', t: 'Find blood', s: 'Real blood banks, compatible donors' },
  { f: 'deck/shot-whatsapp.png', t: 'WhatsApp alerts', s: 'Accept, start code, live location' },
  { f: 'deck/shot-pages.png', t: 'Voice on every page', s: 'Hindi + English, hand-off to SOS' },
  { f: 'deck/shot-map.png', t: 'Live map', s: 'Real places, fastest route' },
];

export const S7: React.FC = () => {
  const [v] = linksOn(7);
  return (
    <Slide n={7} eyebrow="Product tour" title="Every feature works by voice">
      <LinkPill x={v.x - 90} y={v.y - 250} w={v.w} h={v.h} icon={CirclePlay} label="Watch the demo" sub="2:44 · YouTube" filled />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', columnGap: 26, rowGap: 16, width: 1480, margin: '0 auto' }}>
        {SHOTS.map((s) => (
          <div key={s.f}>
            <div style={{ borderRadius: 22, overflow: 'hidden', border: `2px solid ${C.border}`, boxShadow: '0 12px 28px rgba(28,40,32,0.08)' }}>
              <Img src={staticFile(s.f)} style={{ width: '100%', display: 'block' }} />
            </div>
            <div style={{ marginTop: 8, whiteSpace: 'nowrap' }}>
              <span style={{ fontSize: 25, fontWeight: 700 }}>{s.t}</span>
              <span style={{ fontSize: 19, color: C.muted, marginLeft: 12 }}>{s.s}</span>
            </div>
          </div>
        ))}
      </div>
    </Slide>
  );
};

/* ============================================================ 8 · why only HelpMe */

type V = 'yes' | 'part' | 'no';
const COLS = ['HelpMe', 'SOS button apps', 'Map search', 'Blood bank portals', 'Ambulance booking apps'];
const ROWS: { f: string; v: V[] }[] = [
  { f: 'Speak naturally in Hindi / Hinglish', v: ['yes', 'no', 'part', 'no', 'no'] },
  { f: 'Understands panicked speech + corrections', v: ['yes', 'no', 'no', 'no', 'no'] },
  { f: 'Ambulance + hospital + blood in one place', v: ['yes', 'part', 'no', 'no', 'part'] },
  { f: 'Acts on the first sentence, no forms', v: ['yes', 'yes', 'no', 'no', 'no'] },
  { f: 'Alerts only compatible blood donors', v: ['yes', 'no', 'no', 'part', 'no'] },
  { f: 'Replies aloud + spoken first aid', v: ['yes', 'no', 'no', 'no', 'no'] },
  { f: 'Works in any phone browser, no install', v: ['yes', 'no', 'yes', 'yes', 'no'] },
];

export const S8: React.FC = () => (
  <Slide n={8} eyebrow="Why only HelpMe" title="One panicked sentence in, help out">
    <div style={{ borderRadius: 28, overflow: 'hidden', border: `2px solid ${C.border}`, background: '#fff' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '2.3fr repeat(5, 1fr)', background: C.primary, color: '#fff', fontSize: 22, fontWeight: 700 }}>
        <div style={{ padding: '16px 24px' }}>Typical tools by category</div>
        {COLS.map((c, i) => (
          <div key={c} style={{ padding: '16px 10px', textAlign: 'center', background: i === 0 ? C.accent : undefined, color: i === 0 ? C.dark : '#fff' }}>
            {c}
          </div>
        ))}
      </div>
      {ROWS.map((r, k) => (
        <div key={r.f} style={{ display: 'grid', gridTemplateColumns: '2.3fr repeat(5, 1fr)', alignItems: 'center', background: k % 2 ? C.bg : '#fff', fontSize: 24 }}>
          <div style={{ padding: '13px 24px', fontWeight: 600 }}>{r.f}</div>
          {r.v.map((v, i) => (
            <div key={i} style={{ display: 'grid', placeItems: 'center', padding: '10px 0', background: i === 0 ? C.accentSoft : undefined }}>
              <Mark v={v} />
            </div>
          ))}
        </div>
      ))}
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18, marginTop: 24 }}>
      {[
        { t: 'Panic-proof clean-up', s: '20 automated tests' },
        { t: '₹0 runtime AI cost', s: 'No LLM, browser speech' },
        { t: 'One agent, 13 emergencies', s: 'Plus blood, maps, alerts' },
        { t: 'Open data, any city', s: 'OpenStreetMap in a day' },
      ].map((x) => (
        <div key={x.t} style={{ background: C.primary, color: '#fff', borderRadius: 22, padding: '16px 22px' }}>
          <div style={{ fontSize: 25, fontWeight: 700, color: C.accent }}>{x.t}</div>
          <div style={{ fontSize: 20, opacity: 0.8 }}>{x.s}</div>
        </div>
      ))}
    </div>
    <div style={{ position: 'absolute', right: 0, top: -54, display: 'flex', gap: 20, fontSize: 18, color: C.muted, alignItems: 'center' }}>
      <Mark v="yes" size={22} /> yes <Mark v="part" size={22} /> partly <Mark v="no" size={22} /> no
    </div>
  </Slide>
);

/* ============================================================ 9 · how it helps + impact */

export const S9: React.FC = () => (
  <Slide n={9} eyebrow="How it helps · impact" title="Seconds saved when seconds matter" sources="12-word SOS at 45 wpm typing vs 150 wpm speaking (Wispr Flow; Stanford 2016) · AIIMS-led committee">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, height: '100%' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {[
          { t: 'Families in panic', s: 'One messy sentence is enough', shirt: C.sos, hair: '#2b211b', skin: '#c98b62' },
          { t: 'Elders', s: 'Hands-free, every reply spoken', shirt: '#3d6b8f', hair: '#d1d5db', skin: '#b07650' },
          { t: 'Can’t type or read English', s: 'Hindi & Hinglish just work', shirt: C.accentDark, hair: '#2b211b', skin: '#a8714e' },
          { t: 'Bystanders at accidents', s: 'Hands stay on the patient', shirt: C.primary, hair: '#3b2a20', skin: '#d29b74' },
        ].map((p) => (
          <div key={p.t} style={{ background: '#fff', border: `2px solid ${C.border}`, borderRadius: 28, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '100%', background: C.soft, display: 'flex', justifyContent: 'center', paddingTop: 18 }}>
              <Person shirt={p.shirt} hair={p.hair} skin={p.skin} size={118} />
            </div>
            <div style={{ fontSize: 26, fontWeight: 700, marginTop: 12, textAlign: 'center' }}>{p.t}</div>
            <div style={{ fontSize: 20, color: C.muted, textAlign: 'center', padding: '2px 16px 16px' }}>{p.s}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Box>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
            <span style={{ fontSize: 96, fontWeight: 700, color: C.accentDark, lineHeight: 1 }}>~11 s</span>
            <span style={{ fontSize: 28, fontWeight: 600 }}>saved on every SOS sentence</span>
          </div>
          <div style={{ marginTop: 18 }}>
            <Bars
              width={740}
              rows={[
                { label: 'Typing (45 wpm)', value: 16, shown: '16 s', color: '#b8c0b9' },
                { label: 'Speaking (150 wpm)', value: 5, shown: '5 s', color: C.primary },
              ]}
            />
          </div>
        </Box>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <Stat n="0" label="extra turns when someone corrects themselves" size={72} />
          <Stat n="1 → 5" label="one sentence replaces five apps" size={72} />
        </div>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 26, padding: '20px 28px', fontSize: 26 }}>
          <b style={{ color: C.accent }}>Illustration:</b> closing just 1% of the ~50,000 preventable deaths ≈ <b>500 lives a year</b>.
        </div>
      </div>
    </div>
  </Slide>
);

/* ============================================================ 10 · Wispr Flow */

export const S10: React.FC = () => (
  <Slide n={10} eyebrow="Wispr Flow · business value" title="Faster to plan, build, run and sell" sources="Wispr Flow pricing & '4× faster' (wisprflow.ai) · 50 prompts × 60 words/day at 45 vs 150 wpm · 240 working days">
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 22 }}>
      {[
        { i: NotebookPen, t: 'Plan', w: 'Wispr Notetaker + MCP', v: 'Calls with hospitals & donors become tasks in Claude Code: no notes to type' },
        { i: Code, t: 'Build', w: 'Flow dictation (Ctrl+Win)', v: 'Prompts, code comments, commits spoken: up to 4× faster than typing' },
        { i: Sparkles, t: 'Run', w: 'Flow-style clean-up', v: '“Write what they meant” inside the app: no wrong hospital, no retry' },
        { i: Briefcase, t: 'Sell', w: 'Notetaker on B2B calls', v: 'Partner calls captured; follow-ups drafted by voice the same day' },
      ].map((x, k) => (
        <div key={x.t} style={{ background: k === 2 ? C.primary : '#fff', color: k === 2 ? '#fff' : C.text, border: k === 2 ? 'none' : `2px solid ${C.border}`, borderRadius: 28, padding: 26 }}>
          <IconTile icon={x.i} bg={k === 2 ? C.accent : C.soft} fg={k === 2 ? C.dark : C.primary} size={64} />
          <div style={{ fontSize: 36, fontWeight: 700, marginTop: 14 }}>{x.t}</div>
          <div style={{ fontSize: 21, fontWeight: 700, color: k === 2 ? C.accent : C.accentDark, marginTop: 2 }}>{x.w}</div>
          <div style={{ fontSize: 22, marginTop: 10, lineHeight: 1.35, opacity: 0.9 }}>{x.v}</div>
        </div>
      ))}
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1.3fr', gap: 22, marginTop: 26 }}>
      <Stat n="4×" label="faster input than typing" src="Wispr Flow: ~220 vs 45 wpm" size={80} />
      <Stat n="~47 min" label="saved a day on prompts" src="50 prompts × 60 words" size={80} />
      <Stat n="~190 h" label="a year back for a solo founder" src="47 min × 240 days" size={80} />
      <Box style={{ background: C.accentSoft, border: 'none' }}>
        <div style={{ fontSize: 26, fontWeight: 700 }}>Cost vs value</div>
        <div style={{ marginTop: 10 }}>
          <Bullets
            size={22}
            gap={8}
            items={[
              <>Flow Pro: <b>$12–15/user/month</b> (~₹15k/yr)</>,
              <>Pays back if it saves <b>&gt;30 h/yr</b> at ₹500/h</>,
              <>Flow API (when approved): premium accuracy tier for B2B / B2G</>,
            ]}
          />
        </div>
      </Box>
    </div>
  </Slide>
);

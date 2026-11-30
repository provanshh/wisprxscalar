import {
  Accessibility,
  Ambulance,
  ArrowRight,
  BellRing,
  CircleCheck,
  Droplet,
  Hand,
  HeartPulse,
  Hospital,
  KeyRound,
  Languages,
  MapPin,
  Mic,
  Navigation,
  NotebookPen,
  Pill as PillIcon,
  Stethoscope,
  Terminal,
} from 'lucide-react';
import React from 'react';
import type { SceneProps } from './scenes1';
import { cue } from './timeline';
import {
  Appear,
  Bubble,
  C,
  Card,
  CheckRow,
  Counter,
  Eyebrow,
  FlatMap,
  Footnote,
  Phone,
  Pill,
  Pin,
  Person,
  pop,
  ramp,
  SceneShell,
  Sfx,
  Typed,
  useT,
  Wave,
  Words,
} from './ui';

/* ============================================================ S07 · WhatsApp alerts */

const ChatHeader: React.FC<{ title: string; sub: string }> = ({ title, sub }) => (
  <div style={{ background: C.primary, color: '#fff', padding: '60px 22px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
    <span style={{ width: 52, height: 52, borderRadius: '50%', background: C.wa, display: 'grid', placeItems: 'center' }}>
      <BellRing size={26} color="#fff" />
    </span>
    <div>
      <div style={{ fontSize: 24, fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)' }}>{sub}</div>
    </div>
  </div>
);

const WaMsg: React.FC<{ at: number; mine?: boolean; children: React.ReactNode }> = ({ at, mine, children }) => {
  const t = useT();
  const p = pop(t, at);
  return (
    <div style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', opacity: Math.min(1, p * 1.5), transform: `scale(${0.9 + 0.1 * p})`, transformOrigin: mine ? 'right' : 'left' }}>
      <div style={{ maxWidth: 300, background: mine ? C.waSoft : '#fff', borderRadius: 18, padding: '12px 16px', fontSize: 21, lineHeight: 1.35, boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>{children}</div>
    </div>
  );
};

export const S07: React.FC<SceneProps> = ({ lines }) => {
  const t = useT();
  const n = cue(lines, '07-narrator');
  const L = n.dur;
  const s = n.start;
  const accept = s + 0.24 * L;
  const famAt = s + 0.34 * L;
  const locAt = s + 0.52 * L;
  const verAt = s + 0.82 * L;
  const pressed = t > accept;
  const dot = ramp(t, locAt + 0.3, verAt);
  return (
    <SceneShell>
      <Sfx name="notify" at={s + 0.02} volume={0.55} />
      <Sfx name="tap" at={accept} volume={0.6} />
      <Sfx name="notify" at={famAt} volume={0.5} />
      <Sfx name="sonar" at={locAt} volume={0.35} />
      <Sfx name="success" at={verAt} volume={0.55} />

      <div style={{ position: 'absolute', left: 120, top: 120, width: 520 }}>
        <Eyebrow>WhatsApp alerts</Eyebrow>
        <Words text="Accept. Start code. Live location." at={0.3} size={70} style={{ marginTop: 22 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 40 }}>
          <CheckRow at={accept + 0.1} label="One tap to accept" />
          <CheckRow at={famAt + 0.2} label="4-digit start code for safety" />
          <CheckRow at={locAt + 0.2} label="Live location until arrival" />
        </div>
      </div>

      <Appear at={s} y={90} style={{ position: 'absolute', left: 760, top: 90 }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: C.muted, textAlign: 'center', marginBottom: 12 }}>Donor · Karan</div>
        <Phone w={400} h={760} screen="#efeae2">
          <ChatHeader title="HelpMe Alerts" sub="Blood request near you" />
          <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <WaMsg at={s + 0.05}>
              <b style={{ color: C.sos }}>Urgent:</b> B+ blood needed at AIIMS hospital · 2.6 km away
              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                <span style={{ flex: 1, textAlign: 'center', borderRadius: 12, padding: '8px 0', fontWeight: 700, background: pressed ? C.success : C.soft, color: pressed ? '#fff' : C.primary, transform: `scale(${pressed ? 1 : 1 + 0.06 * Math.sin(t * 8)})` }}>
                  Accept
                </span>
                <span style={{ flex: 1, textAlign: 'center', borderRadius: 12, padding: '8px 0', fontWeight: 700, background: '#f3f4f6', color: C.muted }}>Reject</span>
              </div>
            </WaMsg>
            <WaMsg at={accept + 0.2} mine>
              Accepted. On my way!
            </WaMsg>
            <WaMsg at={locAt}>
              <div style={{ fontWeight: 700 }}>Sharing live location</div>
              <div style={{ marginTop: 8, height: 130, borderRadius: 12, background: C.map, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', left: 20, right: 20, top: 62, height: 8, borderRadius: 4, background: '#fff' }} />
                <div style={{ position: 'absolute', top: 50, left: 20 + dot * 220, width: 30, height: 30, borderRadius: '50%', background: '#3b82f6', border: '5px solid #fff' }} />
                <MapPin size={36} color={C.sos} style={{ position: 'absolute', right: 14, top: 34 }} />
              </div>
            </WaMsg>
          </div>
        </Phone>
      </Appear>

      <Appear at={famAt - 0.2} y={90} style={{ position: 'absolute', left: 1290, top: 90 }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: C.muted, textAlign: 'center', marginBottom: 12 }}>Family</div>
        <Phone w={400} h={760} screen="#efeae2">
          <ChatHeader title="HelpMe Alerts" sub="Request #964924" />
          <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <WaMsg at={famAt}>
              <b>Karan accepted</b> your B+ request.
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <KeyRound size={22} color={C.accentDark} /> Start code: <b style={{ letterSpacing: 4, fontSize: 26 }}>1876</b>
              </div>
            </WaMsg>
            <WaMsg at={locAt + 0.3}>
              Karan is <b>{Math.max(1, Math.round(8 - dot * 7))} min</b> away · live location on
            </WaMsg>
            <WaMsg at={verAt} mine>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: C.success, fontWeight: 700 }}>
                <CircleCheck size={24} /> Code 1876 verified
              </span>
              <div>Donation started</div>
            </WaMsg>
          </div>
        </Phone>
      </Appear>
      <Footnote>Demo: WhatsApp messages are simulated in the app</Footnote>
    </SceneShell>
  );
};

/* ============================================================ S08 · voice on every page */

const TILES = [
  { k: 'Hospitals', icon: Hospital, color: C.sos },
  { k: 'Find Blood', icon: Droplet, color: '#b91c1c' },
  { k: 'Ambulance', icon: Ambulance, color: C.accentDark },
  { k: 'Doctors', icon: Stethoscope, color: '#3d6b8f' },
  { k: 'Pharmacy', icon: PillIcon, color: C.success },
];

export const S08: React.FC<SceneProps> = ({ lines }) => {
  const t = useT();
  const a = cue(lines, '08a-user');
  const b = cue(lines, '08b-user');
  const c = cue(lines, '08c-narrator');
  const listAt = (i: number) => c.start + 0.12 * c.dur + i * 0.11 * c.dur;
  const handoff = c.start + 0.72 * c.dur;
  const active = (i: number) => (i === 0 && t >= a.start && t <= a.end + 0.6) || (i === 4 && t >= b.start && t <= b.end + 0.6);
  return (
    <SceneShell>
      <Sfx name="tap" at={a.start - 0.2} volume={0.5} />
      <Sfx name="ding" at={a.end + 0.1} volume={0.35} />
      <Sfx name="tap" at={b.start - 0.2} volume={0.5} />
      <Sfx name="ding" at={b.end + 0.1} volume={0.35} />
      {TILES.map((_, i) => (
        <Sfx key={i} name="pop" at={listAt(i)} volume={0.35} />
      ))}
      <Sfx name="whoosh" at={handoff} volume={0.4} />

      <Eyebrow style={{ position: 'absolute', left: 100, top: 60 }}>Voice on every page</Eyebrow>
      <div style={{ position: 'absolute', left: 100, top: 120, display: 'flex', gap: 26 }}>
        {TILES.map((tile, i) => {
          const pulse = pop(t, listAt(i), 8);
          const on = active(i);
          const Icon = tile.icon;
          return (
            <Appear key={tile.k} at={0.15 + i * 0.08} y={40}>
              <div style={{ width: 318, height: 250, borderRadius: 30, background: '#fff', border: `4px solid ${on ? C.accent : C.border}`, padding: 26, position: 'relative', transform: `scale(${on ? 1.05 : 1 + 0.05 * Math.sin(Math.PI * Math.min(1, pulse))})`, boxShadow: on ? '0 20px 40px rgba(245,166,35,0.3)' : '0 12px 28px rgba(28,40,32,0.06)' }}>
                <span style={{ width: 84, height: 84, borderRadius: 22, background: tile.color, display: 'grid', placeItems: 'center' }}>
                  <Icon size={46} color="#fff" />
                </span>
                <div style={{ fontSize: 36, fontWeight: 700, marginTop: 22 }}>{tile.k}</div>
                <div style={{ position: 'absolute', right: 22, top: 22, width: 60, height: 60, borderRadius: '50%', background: on ? C.sos : C.soft, display: 'grid', placeItems: 'center' }}>
                  <Mic size={30} color={on ? '#fff' : C.primary} />
                </div>
                <div style={{ fontSize: 20, color: C.muted, marginTop: 4 }}>Ask by voice</div>
              </div>
            </Appear>
          );
        })}
      </div>

      <div style={{ position: 'absolute', left: 100, top: 430, width: 820 }}>
        <Bubble side="user" at={a.start} size={36} maxWidth={820}>
          मुझे पास का अस्पताल दिखाओ
        </Bubble>
        <Appear at={a.end + 0.1} y={30} style={{ marginTop: 20 }}>
          <Card style={{ display: 'flex', alignItems: 'center', gap: 22, padding: 24 }}>
            <span style={{ width: 70, height: 70, borderRadius: 20, background: C.sosSoft, display: 'grid', placeItems: 'center' }}>
              <Hospital size={38} color={C.sos} />
            </span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 30, fontWeight: 700 }}>नज़दीकी अस्पताल · 1.2 km</div>
              <div style={{ fontSize: 22, color: C.muted }}>Route ready · 4 min drive</div>
            </div>
            <Navigation size={36} color={C.primary} />
          </Card>
        </Appear>
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 430, width: 820 }}>
        <Bubble side="user" at={b.start} size={36} maxWidth={820}>
          Nearest pharmacy, open now.
        </Bubble>
        <Appear at={b.end + 0.1} y={30} style={{ marginTop: 20 }}>
          <Card style={{ display: 'flex', alignItems: 'center', gap: 22, padding: 24 }}>
            <span style={{ width: 70, height: 70, borderRadius: 20, background: '#e3f5ea', display: 'grid', placeItems: 'center' }}>
              <PillIcon size={38} color={C.success} />
            </span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 30, fontWeight: 700 }}>Pharmacy · open now · 0.8 km</div>
              <div style={{ fontSize: 22, color: C.muted }}>3 more within 2 km</div>
            </div>
            <Navigation size={36} color={C.primary} />
          </Card>
        </Appear>
      </div>

      <Appear at={handoff} y={30} style={{ position: 'absolute', left: 100, right: 100, top: 760 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, background: C.primary, color: '#fff', borderRadius: 999, padding: '22px 40px', fontSize: 36, fontWeight: 700 }}>
          Anything bigger
          <ArrowRight size={40} color={C.accent} style={{ transform: `translateX(${Math.sin(t * 6) * 8}px)` }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: C.sos, borderRadius: 999, padding: '8px 26px' }}>
            <HeartPulse size={34} /> SOS agent, pre-filled
          </span>
        </div>
      </Appear>
    </SceneShell>
  );
};

/* ============================================================ S09 · live map */

const MAP_PINS = [
  { x: 520, y: 220, c: C.sos, i: 'h' },
  { x: 1290, y: 260, c: C.success, i: 'p' },
  { x: 380, y: 560, c: '#b91c1c', i: 'b' },
  { x: 1150, y: 600, c: C.sos, i: 'h' },
  { x: 760, y: 170, c: '#3d6b8f', i: 'd' },
  { x: 1480, y: 470, c: C.success, i: 'p' },
  { x: 250, y: 330, c: '#3d6b8f', i: 'd' },
  { x: 980, y: 690, c: '#b91c1c', i: 'b' },
  { x: 1560, y: 170, c: C.sos, i: 'h' },
];

const pinIcon = (i: string) =>
  i === 'h' ? <Hospital size={28} color="#fff" /> : i === 'p' ? <PillIcon size={28} color="#fff" /> : i === 'b' ? <Droplet size={28} color="#fff" fill="#fff" /> : <Stethoscope size={28} color="#fff" />;

export const S09: React.FC<SceneProps> = ({ lines }) => {
  const t = useT();
  const n = cue(lines, '09-narrator');
  const L = n.dur;
  const me = { x: 880, y: 420 };
  const routeAt = n.start + 0.5 * L;
  const route = `M ${me.x} ${me.y} L ${me.x} 600 L 1150 600`;
  const routeLen = 180 + 270;
  const drawn = ramp(t, routeAt, routeAt + 1.2);
  const tapAt = n.start + 0.82 * L;
  const sweep = ((t - 0.2) * 140) % 360;
  return (
    <SceneShell>
      <Sfx name="sonar" at={0.3} volume={0.5} />
      {MAP_PINS.map((_, i) => (
        <Sfx key={i} name="pop" at={n.start + 0.08 * L + i * 0.16} volume={0.3} />
      ))}
      <Sfx name="whoosh" at={routeAt} volume={0.35} />
      <Sfx name="tap" at={tapAt} volume={0.6} />

      <div style={{ position: 'absolute', left: 80, top: 70 }}>
        <FlatMap w={1760} h={800}>
          <div
            style={{
              position: 'absolute',
              left: me.x - 640,
              top: me.y - 640,
              width: 1280,
              height: 1280,
              borderRadius: '50%',
              background: `conic-gradient(from ${sweep}deg, rgba(46,74,54,0.22), rgba(46,74,54,0) 60deg)`,
              opacity: 1 - ramp(t, n.start + 0.6 * L, n.start + 0.8 * L),
            }}
          />
          <svg width={1760} height={800} style={{ position: 'absolute', inset: 0 }}>
            <path d={route} stroke={C.primary} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={routeLen} strokeDashoffset={routeLen * (1 - drawn)} />
          </svg>
          {MAP_PINS.map((p, i) => (
            <Pin key={i} x={p.x} y={p.y} at={n.start + 0.08 * L + i * 0.16} color={p.c} icon={pinIcon(p.i)} size={60} />
          ))}
          <div style={{ position: 'absolute', left: me.x - 20, top: me.y - 20, width: 40, height: 40, borderRadius: '50%', background: '#3b82f6', border: '7px solid #fff', boxShadow: `0 0 0 ${14 + Math.sin(t * 4) * 6}px rgba(59,130,246,0.2)` }} />
          <div style={{ position: 'absolute', left: 28, top: 28, display: 'flex', gap: 12 }}>
            {['All', 'Hospitals', 'Pharmacies', 'Blood banks', 'Clinics'].map((f, i) => (
              <Pill key={f} bg={i === 0 ? C.primary : '#fff'} color={i === 0 ? '#fff' : C.primary} size={22}>
                {f}
              </Pill>
            ))}
          </div>
          <Appear at={routeAt + 1.0} y={20} style={{ position: 'absolute', left: 1180, top: 520 }}>
            <div style={{ background: '#fff', borderRadius: 22, padding: '16px 22px', boxShadow: '0 12px 28px rgba(0,0,0,0.12)' }}>
              <div style={{ fontSize: 30, fontWeight: 700 }}>2.6 km · 8 min</div>
              <div style={{ fontSize: 20, color: C.muted }}>Fastest route to hospital</div>
            </div>
          </Appear>
          <Appear at={tapAt - 0.3} y={30} style={{ position: 'absolute', right: 30, bottom: 30 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: t > tapAt ? C.primary : C.accent, color: t > tapAt ? '#fff' : C.dark, borderRadius: 999, padding: '18px 30px', fontSize: 28, fontWeight: 700, transform: `scale(${t > tapAt && t < tapAt + 0.2 ? 0.94 : 1})` }}>
              <Navigation size={28} /> Open in Google Maps
            </div>
          </Appear>
        </FlatMap>
      </div>
      <Footnote>Map data © OpenStreetMap contributors</Footnote>
    </SceneShell>
  );
};

/* ============================================================ S10 · donors + languages */

const LANGS = [
  { tag: 'हिन्दी', u: 'मुझे B+ खून चाहिए', a: 'ठीक है — B+ खून। अभी ब्लड बैंक ढूँढ रहा हूँ।' },
  { tag: 'Hinglish', u: 'Mujhe B+ blood chahiye', a: 'Theek hai — B+ blood. Abhi blood banks dhoondh raha hoon.' },
  { tag: 'English', u: 'I need B+ blood', a: 'Got it — B+ blood. Searching blood banks right now.' },
];

export const S10: React.FC<SceneProps> = ({ lines }) => {
  const n = cue(lines, '10-narrator');
  const L = n.dur;
  const steps = ['Your details', 'Blood group', 'Aadhaar photo (sample)', 'Live selfie (sample)', 'You’re a donor!'];
  const stepAt = (i: number) => n.start + 0.04 * L + i * 0.08 * L;
  const langAt = (i: number) => n.start + 0.5 * L + i * 0.13 * L;
  return (
    <SceneShell>
      <Sfx name="success" at={stepAt(4) + 0.4} volume={0.5} />
      {LANGS.map((_, i) => (
        <Sfx key={i} name="pop" at={langAt(i)} volume={0.4} />
      ))}
      <Card style={{ position: 'absolute', left: 80, top: 70, width: 760, height: 800, padding: 44 }}>
        <Eyebrow>Give back</Eyebrow>
        <div style={{ fontSize: 60, fontWeight: 700, marginTop: 14 }}>Become a donor</div>
        <div style={{ fontSize: 26, color: C.muted }}>Five quick steps</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 40 }}>
          {steps.map((s, i) => (
            <CheckRow key={s} at={stepAt(i)} label={`${i + 1}. ${s}`} size={32} />
          ))}
        </div>
      </Card>
      <div style={{ position: 'absolute', left: 900, top: 70, width: 940 }}>
        <Eyebrow>Replies in your language</Eyebrow>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 26 }}>
          {LANGS.map((l, i) => (
            <Appear key={l.tag} at={langAt(i)} y={30}>
              <div style={{ background: '#fff', borderRadius: 28, border: `2px solid ${C.border}`, padding: 22 }}>
                <Pill bg={C.accentSoft} color={C.accentDark} size={20}>
                  <Languages size={20} /> {l.tag}
                </Pill>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                  <Bubble side="user" at={langAt(i) + 0.15} size={26} maxWidth={720}>
                    {l.u}
                  </Bubble>
                  <Bubble side="agent" at={langAt(i) + 0.45} size={26} maxWidth={760}>
                    {l.a}
                  </Bubble>
                </div>
              </div>
            </Appear>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};

/* ============================================================ S11 · built with Wispr Flow */

const Node: React.FC<{ at: number; icon: React.ReactNode; title: string; sub: string }> = ({ at, icon, title, sub }) => (
  <Appear at={at} y={24}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(255,255,255,0.08)', borderRadius: 22, padding: '16px 18px' }}>
      <span style={{ width: 60, height: 60, borderRadius: 16, background: C.accent, display: 'grid', placeItems: 'center', flexShrink: 0 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 26, fontWeight: 700 }}>{title}</div>
        <div style={{ fontSize: 19, color: 'rgba(255,255,255,0.6)' }}>{sub}</div>
      </div>
    </div>
  </Appear>
);

const Down: React.FC<{ at: number }> = ({ at }) => {
  const t = useT();
  return <div style={{ width: 4, height: 34, margin: '6px 0 6px 46px', background: C.accent, opacity: ramp(t, at, at + 0.3), borderRadius: 2 }} />;
};

export const S11: React.FC<SceneProps> = ({ lines }) => {
  const t = useT();
  const n = cue(lines, '11-narrator');
  const L = n.dur;
  const s = n.start;
  const planAt = s + 0.18 * L;
  const keyAt = s + 0.5 * L;
  const pressed = t > keyAt && t < keyAt + 2.6;
  const countAt = s + 0.74 * L;
  const col: React.CSSProperties = { width: 540, height: 600, background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.1)', borderRadius: 34, padding: 32 };
  const Key: React.FC<{ k: string }> = ({ k }) => (
    <span style={{ display: 'inline-grid', placeItems: 'center', minWidth: 110, height: 76, borderRadius: 16, background: pressed ? C.accent : '#fff', color: C.dark, fontSize: 30, fontWeight: 700, boxShadow: pressed ? '0 2px 0 #b5770a' : '0 8px 0 #c9cfc6', transform: `translateY(${pressed ? 6 : 0}px)` }}>{k}</span>
  );
  return (
    <SceneShell dark>
      <Sfx name="riser" at={0} volume={0.3} />
      <Sfx name="pop" at={planAt} volume={0.4} />
      <Sfx name="tap" at={keyAt} volume={0.6} />
      <Sfx name="typing" at={keyAt + 0.6} volume={0.25} />
      <Sfx name="impact" at={countAt} volume={0.5} />
      <Sfx name="ding" at={countAt + 1.3} volume={0.45} />

      <div style={{ position: 'absolute', left: 100, top: 60 }}>
        <Eyebrow>Built with Wispr Flow</Eyebrow>
        <Words text="Built the way it works: by voice." at={0.3} size={70} highlight={{ voice: C.accent }} style={{ marginTop: 14 }} />
      </div>
      <div style={{ position: 'absolute', left: 100, top: 270, display: 'flex', gap: 40 }}>
        <Appear at={planAt - 0.2} y={60}>
          <div style={col}>
            <div style={{ fontSize: 22, fontWeight: 700, color: C.accent, letterSpacing: 1 }}>1 · PLAN BY VOICE</div>
            <div style={{ marginTop: 22 }}>
              <Node at={planAt} icon={<NotebookPen size={32} color={C.dark} />} title="Wispr Notetaker" sub="Planning calls, doctor interviews" />
              <Down at={planAt + 0.5} />
              <Node at={planAt + 0.7} icon={<KeyRound size={32} color={C.dark} />} title="Wispr Flow MCP" sub="Read-only, in .mcp.json" />
              <Down at={planAt + 1.2} />
              <Node at={planAt + 1.4} icon={<Terminal size={32} color={C.dark} />} title="Claude Code" sub="Meetings → tasks → code" />
            </div>
          </div>
        </Appear>
        <Appear at={keyAt - 0.6} y={60}>
          <div style={col}>
            <div style={{ fontSize: 22, fontWeight: 700, color: C.accent, letterSpacing: 1 }}>2 · BUILD BY VOICE</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 30 }}>
              <Key k="Ctrl" /> <span style={{ fontSize: 34 }}>+</span> <Key k="Win" />
            </div>
            <div style={{ marginTop: 26 }}>
              <Wave active={pressed} color={C.accent} bars={20} h={60} />
            </div>
            <div style={{ marginTop: 22, background: '#0f1a13', borderRadius: 20, padding: 22, fontFamily: 'Consolas, monospace', fontSize: 22, color: '#d1e7d6', lineHeight: 1.45, minHeight: 190 }}>
              <span style={{ color: C.accent }}>&gt; </span>
              <Typed text="add a clean-up step that drops fillers and applies 'nahi nahi' corrections, with tests" at={keyAt + 0.5} dur={2.4} caret />
            </div>
          </div>
        </Appear>
        <Appear at={countAt - 0.4} y={60}>
          <div style={col}>
            <div style={{ fontSize: 22, fontWeight: 700, color: C.accent, letterSpacing: 1 }}>3 · TIME SAVED</div>
            <div style={{ fontSize: 150, fontWeight: 700, color: C.accent, lineHeight: 1, marginTop: 26 }}>
              <Counter from={1} to={4} at={countAt} dur={1.1} suffix="×" />
            </div>
            <div style={{ fontSize: 30, fontWeight: 600 }}>faster than typing</div>
            <div style={{ height: 2, background: 'rgba(255,255,255,0.12)', margin: '26px 0' }} />
            <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1 }}>
              ~<Counter to={47} at={countAt + 0.6} dur={1.2} /> min
            </div>
            <div style={{ fontSize: 26, fontWeight: 600, color: 'rgba(255,255,255,0.75)' }}>saved a day on prompts</div>
          </div>
        </Appear>
      </div>
      <Footnote dark>Wispr Flow: ~220 vs 45 wpm · 50 prompts × 60 words at 45 vs 150 wpm</Footnote>
    </SceneShell>
  );
};

/* ============================================================ S12 · impact */

const WHO = [
  { l: 'Families in panic', icon: HeartPulse, shirt: C.sos, hair: '#2b211b', skin: '#c98b62' },
  { l: 'Elders', icon: Accessibility, shirt: '#3d6b8f', hair: '#d1d5db', skin: '#b07650' },
  { l: 'Can’t type or read English', icon: Languages, shirt: C.accentDark, hair: '#2b211b', skin: '#a8714e' },
  { l: 'Bystanders at an accident', icon: Hand, shirt: C.primary, hair: '#3b2a20', skin: '#d29b74' },
];

export const S12: React.FC<SceneProps> = ({ lines }) => {
  const n = cue(lines, '12-narrator');
  const L = n.dur;
  const whoAt = (i: number) => n.start + i * 0.17 * L;
  const statAt = n.start + 0.72 * L;
  return (
    <SceneShell>
      {WHO.map((_, i) => (
        <Sfx key={i} name="pop" at={whoAt(i)} volume={0.4} />
      ))}
      <Sfx name="ding" at={statAt} volume={0.5} />
      <Eyebrow style={{ position: 'absolute', left: 100, top: 70 }}>Who it helps</Eyebrow>
      <div style={{ position: 'absolute', left: 100, top: 130, display: 'flex', gap: 30 }}>
        {WHO.map((w, i) => {
          const Icon = w.icon;
          return (
            <Appear key={w.l} at={whoAt(i)} y={60}>
              <div style={{ width: 405, height: 420, borderRadius: 34, background: '#fff', border: `2px solid ${C.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 30, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 200, background: C.soft }} />
                <Person shirt={w.shirt} hair={w.hair} skin={w.skin} size={170} style={{ position: 'relative' }} />
                <span style={{ position: 'absolute', top: 24, right: 24, width: 70, height: 70, borderRadius: 20, background: C.accent, display: 'grid', placeItems: 'center' }}>
                  <Icon size={38} color={C.dark} />
                </span>
                <div style={{ fontSize: 32, fontWeight: 700, marginTop: 18, textAlign: 'center', padding: '0 20px' }}>{w.l}</div>
              </div>
            </Appear>
          );
        })}
      </div>
      <Appear at={statAt} y={40} style={{ position: 'absolute', left: 100, right: 100, top: 610 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, background: C.primary, color: '#fff', borderRadius: 40, padding: '30px 50px' }}>
          <div style={{ fontSize: 130, fontWeight: 700, color: C.accent, lineHeight: 1 }}>
            ~<Counter to={11} at={statAt + 0.1} dur={0.9} /> s
          </div>
          <div>
            <div style={{ fontSize: 48, fontWeight: 700 }}>saved on every SOS sentence</div>
            <div style={{ fontSize: 24, color: 'rgba(255,255,255,0.65)', marginTop: 6 }}>12 words: typing at 45 wpm vs speaking at 150 wpm. More when hands shake.</div>
          </div>
        </div>
      </Appear>
    </SceneShell>
  );
};

/* ============================================================ S13 · close */

export const S13: React.FC<SceneProps> = ({ lines }) => {
  const t = useT();
  const n = cue(lines, '13-narrator');
  return (
    <SceneShell dark>
      <Sfx name="impact" at={n.start} volume={0.6} />
      <Sfx name="ding" at={n.start + 0.9} volume={0.5} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: 60 }}>
        <Appear at={n.start} y={0} scale={0.7} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <span style={{ width: 150, height: 150, borderRadius: '50%', background: C.accent, display: 'grid', placeItems: 'center', transform: `scale(${1 + 0.04 * Math.sin(t * 5)})` }}>
            <HeartPulse size={84} color={C.dark} strokeWidth={2.4} />
          </span>
          <span style={{ fontSize: 170, fontWeight: 700, letterSpacing: -4 }}>
            HelpMe<span style={{ color: C.accent }}>.</span>
          </span>
        </Appear>
        <Words text="Madad, bas ek sentence door." at={n.start + 0.8} size={72} color={C.accent} style={{ marginTop: 26 }} />
        <Appear at={n.start + 1.8} y={20} style={{ marginTop: 56, display: 'flex', gap: 20 }}>
          <Pill bg="rgba(255,255,255,0.1)" color="#fff" size={28}>
            India Runs on Voice · Scaler × Wispr
          </Pill>
          <Pill bg="rgba(255,255,255,0.1)" color="#fff" size={28}>
            github.com/provanshh/wisprxscalar
          </Pill>
        </Appear>
      </div>
    </SceneShell>
  );
};

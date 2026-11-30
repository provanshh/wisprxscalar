import { Ambulance, CircleCheck, Droplet, Hand, HeartPulse, Languages, Siren } from 'lucide-react';
import React from 'react';
import { cue, type TimedLine } from './timeline';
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
  MicOrb,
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

export interface SceneProps {
  lines: TimedLine[];
  duration: number;
}

/* ============================================================ S01 · hook */

export const S01: React.FC<SceneProps> = ({ lines }) => {
  const t = useT();
  const n = cue(lines, '01-narrator');
  const L = n.dur;
  const errAt = n.start + 0.86 * L;
  const shake = t > errAt ? Math.sin((t - errAt) * 70) * 14 * Math.exp(-(t - errAt) * 5) : 0;
  const bad = t > errAt;
  return (
    <SceneShell dark whoosh={false}>
      <Sfx name="heartbeat" at={0.05} volume={0.9} />
      <Sfx name="heartbeat" at={0.95} volume={0.8} />
      <Sfx name="heartbeat" at={1.85} volume={0.6} />
      <Sfx name="typing" at={n.start + 0.5 * L} volume={0.45} />
      <Sfx name="error" at={errAt} volume={0.5} />
      <Sfx name="impact" at={errAt} volume={0.7} />

      <div style={{ position: 'absolute', left: 140, top: 210, width: 980 }}>
        <Words text="2 AM." at={n.start} size={150} color={C.accent} />
        <Words text="Papa has chest pain." at={n.start + 0.22 * L} size={80} style={{ marginTop: 18 }} />
        <Words text="And every app wants you to…" at={n.start + 0.5 * L} size={60} color="rgba(255,255,255,0.7)" style={{ marginTop: 26 }} />
        <div style={{ marginTop: 56, transform: `rotate(-5deg) scale(${pop(t, errAt, 8)})`, transformOrigin: 'left center', display: 'inline-block' }}>
          <span style={{ fontSize: 150, fontWeight: 700, color: C.sos, border: `8px solid ${C.sos}`, borderRadius: 24, padding: '0 34px', letterSpacing: 4 }}>TYPE.</span>
        </div>
      </div>

      <Appear at={0.4} y={120} style={{ position: 'absolute', left: 1240, top: 120 }}>
        <div style={{ transform: `translateX(${shake}px)` }}>
          <Phone w={420} h={820}>
            <div style={{ padding: '70px 30px 30px', fontSize: 24, color: C.text }}>
              <div style={{ fontSize: 34, fontWeight: 700 }}>Request ambulance</div>
              <div style={{ fontSize: 20, color: C.muted, marginTop: 4 }}>Fill all fields (English only)</div>
              {[
                { l: 'Patient name *', v: '' },
                { l: 'Emergency type *', v: 'Ambulnce chst pian', typing: true },
                { l: 'Blood group *', v: 'Select ▾' },
                { l: 'Full address *', v: '' },
                { l: 'Pincode *', v: '' },
              ].map((f, i) => (
                <div key={f.l} style={{ marginTop: 22 }}>
                  <div style={{ fontSize: 19, fontWeight: 600, color: C.muted }}>{f.l}</div>
                  <div
                    style={{
                      marginTop: 6,
                      height: 58,
                      borderRadius: 14,
                      border: `2.5px solid ${bad && (i === 0 || i === 3 || i === 4) ? C.sos : C.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0 16px',
                      fontSize: 22,
                      color: f.typing ? C.text : C.muted,
                    }}
                  >
                    {f.typing ? <Typed text={f.v} at={n.start + 0.5 * L} dur={0.3 * L} caret /> : f.v}
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 18, fontSize: 19, color: C.sos, fontWeight: 600, opacity: bad ? 1 : 0 }}>Please fill all required fields *</div>
            </div>
          </Phone>
        </div>
      </Appear>
    </SceneShell>
  );
};

/* ============================================================ S02 · problem */

const SCRIPTS = ['हिन्दी', 'தமிழ்', 'বাংলা', 'తెలుగు', 'मराठी', 'ગુજરાતી', 'ಕನ್ನಡ', 'മലയാളം', 'ਪੰਜਾਬੀ', 'ଓଡ଼ିଆ', 'اردو'];

export const S02: React.FC<SceneProps> = ({ lines }) => {
  const t = useT();
  const n = cue(lines, '02-narrator');
  const L = n.dur;
  const at = [n.start + 0.02 * L, n.start + 0.22 * L, n.start + 0.47 * L, n.start + 0.74 * L];
  const shake = Math.sin(t * 38) * 6;
  const card: React.CSSProperties = { width: 520, height: 520, background: 'rgba(255,255,255,0.06)', border: '2px solid rgba(255,255,255,0.1)', borderRadius: 36, padding: 40, color: '#fff' };
  return (
    <SceneShell dark>
      {at.slice(0, 3).map((a) => (
        <Sfx key={a} name="pop" at={a} volume={0.5} />
      ))}
      <Sfx name="impact" at={at[3]} volume={0.6} />
      <Sfx name="strike" at={at[3] + 0.5} volume={0.6} />

      <Eyebrow style={{ position: 'absolute', left: 120, top: 80 }}>The problem</Eyebrow>
      <div style={{ position: 'absolute', left: 120, top: 150, display: 'flex', gap: 40 }}>
        <Appear at={at[0]} y={80}>
          <div style={card}>
            <div style={{ transform: `rotate(${shake}deg)`, width: 120, height: 120, borderRadius: 30, background: C.sos, display: 'grid', placeItems: 'center' }}>
              <Hand size={70} color="#fff" />
            </div>
            <div style={{ fontSize: 50, fontWeight: 700, marginTop: 34 }}>Hands shake</div>
            <div style={{ marginTop: 26, background: '#fff', color: C.text, borderRadius: 18, padding: '18px 22px', fontSize: 30 }}>
              <Typed text="B posittve bluod chaiye" at={at[0] + 0.4} dur={1.6} caret />
            </div>
            <div style={{ marginTop: 14, height: 5, width: 300, background: `repeating-linear-gradient(90deg, ${C.sos} 0 10px, transparent 10px 16px)`, opacity: ramp(t, at[0] + 1.8, at[0] + 2.1) }} />
          </div>
        </Appear>
        <Appear at={at[1]} y={80}>
          <div style={card}>
            <div style={{ width: 120, height: 120, borderRadius: 30, background: C.accent, display: 'grid', placeItems: 'center' }}>
              <Languages size={70} color={C.dark} />
            </div>
            <div style={{ fontSize: 150, fontWeight: 700, color: C.accent, marginTop: 20, lineHeight: 1 }}>
              <Counter to={89} at={at[1] + 0.2} dur={1.1} suffix="%" />
            </div>
            <div style={{ fontSize: 40, fontWeight: 600, marginTop: 10 }}>of Indians don’t speak English</div>
            <div style={{ fontSize: 22, color: 'rgba(255,255,255,0.55)', marginTop: 12 }}>Only ~10.6% do · Census 2011</div>
          </div>
        </Appear>
        <Appear at={at[2]} y={80}>
          <div style={{ ...card, position: 'relative', overflow: 'hidden' }}>
            <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.15 }}>
              Millions can’t read
              <br />a form at all
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 34 }}>
              {SCRIPTS.map((s, i) => {
                const p = pop(t, at[2] + 0.3 + i * 0.08, 10);
                return (
                  <span key={s} style={{ transform: `scale(${p}) translateY(${Math.sin(t * 2 + i) * 4}px)`, background: i % 3 === 0 ? C.accent : 'rgba(255,255,255,0.12)', color: i % 3 === 0 ? C.dark : '#fff', borderRadius: 999, padding: '8px 18px', fontSize: 27, fontWeight: 600 }}>
                    {s}
                  </span>
                );
              })}
            </div>
          </div>
        </Appear>
      </div>

      <div style={{ position: 'absolute', left: 120, right: 120, top: 712, display: 'flex', alignItems: 'baseline', gap: 22, whiteSpace: 'nowrap', opacity: ramp(t, at[3], at[3] + 0.3), transform: `translateY(${(1 - ramp(t, at[3], at[3] + 0.4)) * 30}px)` }}>
        <span style={{ fontSize: 62, fontWeight: 700, color: 'rgba(255,255,255,0.75)' }}>When every second counts,</span>
        <span style={{ position: 'relative', fontSize: 80, fontWeight: 700, color: C.sos }}>
          typing
          <span style={{ position: 'absolute', left: -6, top: '55%', height: 9, borderRadius: 6, background: '#fff', width: `${ramp(t, at[3] + 0.5, at[3] + 0.8) * 106}%` }} />
        </span>
        <span style={{ fontSize: 62, fontWeight: 700 }}>is the problem.</span>
      </div>
    </SceneShell>
  );
};

/* ============================================================ S03 · reveal */

export const S03: React.FC<SceneProps> = ({ lines }) => {
  const t = useT();
  const n = cue(lines, '03-narrator');
  const L = n.dur;
  const chips = ['No typing', 'No forms', 'Just say it'];
  const chipAt = [n.start + 0.55 * L, n.start + 0.68 * L, n.start + 0.8 * L];
  return (
    <SceneShell>
      <Sfx name="riser" at={0} volume={0.45} />
      <Sfx name="ding" at={0.9} volume={0.55} />
      {chipAt.map((a) => (
        <Sfx key={a} name="pop" at={a} volume={0.5} />
      ))}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 110 }}>
        <MicOrb size={210} active={t > 0.9} at={0.75} />
        <Appear at={n.start} y={30} style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 26 }}>
          <span style={{ width: 120, height: 120, borderRadius: '50%', background: C.accent, display: 'grid', placeItems: 'center' }}>
            <HeartPulse size={66} color={C.dark} strokeWidth={2.4} />
          </span>
          <span style={{ fontSize: 140, fontWeight: 700, letterSpacing: -3, color: C.primary }}>
            HelpMe<span style={{ color: C.accent }}>.</span>
          </span>
        </Appear>
        <Words text="Emergency help for India, one spoken sentence away." at={n.start + 0.18 * L} size={52} weight={600} color={C.muted} style={{ marginTop: 20, textAlign: 'center' }} />
        <div style={{ display: 'flex', gap: 24, marginTop: 50 }}>
          {chips.map((c, i) => (
            <Appear key={c} at={chipAt[i]} y={30}>
              <Pill bg={i === 2 ? C.primary : C.accentSoft} color={i === 2 ? '#fff' : C.primary} size={38}>
                {c}
              </Pill>
            </Appear>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};

/* ============================================================ S04 · panic-proof voice */

const HEARD: { w: string; strike?: 1 | 2 }[] = [
  { w: 'B' },
  { w: 'positive' },
  { w: 'blood' },
  { w: 'chahiye,' },
  { w: 'um,', strike: 1 },
  { w: 'do' },
  { w: 'units,' },
  { w: 'Saroj', strike: 2 },
  { w: 'hospital', strike: 2 },
  { w: 'mein…', strike: 2 },
  { w: 'nahi', strike: 2 },
  { w: 'nahi,', strike: 2 },
  { w: 'AIIMS' },
  { w: 'hospital!' },
];

export const S04: React.FC<SceneProps> = ({ lines }) => {
  const t = useT();
  const u = cue(lines, '04a-user');
  const c = cue(lines, '04b-narrator');
  const s1 = c.start + 0.2 * c.dur;
  const s2 = c.start + 0.3 * c.dur;
  const cleanAt = c.start + 0.44 * c.dur;
  const slotAt = c.start + 0.6 * c.dur;
  const firstTry = c.end - 1.1;
  const speaking = t >= u.start && t <= u.end;
  return (
    <SceneShell>
      <Sfx name="tap" at={u.start - 0.25} volume={0.5} />
      <Sfx name="strike" at={s1} volume={0.7} />
      <Sfx name="strike" at={s2} volume={0.7} />
      <Sfx name="ding" at={cleanAt} volume={0.5} />
      <Sfx name="success" at={firstTry} volume={0.55} />

      <Appear at={0.15} x={-80} y={0} style={{ position: 'absolute', left: 110, top: 100 }}>
        <Phone w={380} h={760}>
          <div style={{ background: C.primary, color: '#fff', padding: '64px 26px 22px' }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>HelpMe Agent</div>
            <div style={{ fontSize: 18, color: C.accent }}>{speaking ? 'Listening…' : 'Hands-free'}</div>
          </div>
          <div style={{ display: 'grid', placeItems: 'center', paddingTop: 110 }}>
            <MicOrb size={170} active={speaking} />
            <div style={{ marginTop: 50 }}>
              <Wave active={speaking} color={C.primary} bars={14} h={80} />
            </div>
            <div style={{ marginTop: 34, fontSize: 22, color: C.muted, fontWeight: 600 }}>Hindi · English · Hinglish</div>
          </div>
        </Phone>
      </Appear>

      <div style={{ position: 'absolute', left: 580, top: 90, width: 1240 }}>
        <Eyebrow>Panic-proof voice · inspired by Wispr Flow</Eyebrow>
        <div style={{ marginTop: 26, display: 'flex', alignItems: 'center', gap: 14 }}>
          <Pill bg={C.border} color={C.muted} size={20}>
            HEARD
          </Pill>
        </div>
        <div style={{ marginTop: 16, fontSize: 50, fontWeight: 600, lineHeight: 1.35 }}>
          {HEARD.map((h, i) => {
            const at = u.start + (i / HEARD.length) * u.dur * 0.92;
            const p = pop(t, at, 12);
            const sAt = h.strike === 1 ? s1 : h.strike === 2 ? s2 : Infinity;
            const sw = ramp(t, sAt, sAt + 0.35);
            return (
              <span key={i} style={{ position: 'relative', display: 'inline-block', marginRight: 16, opacity: Math.min(1, p * 1.6) * (h.strike && t > sAt ? 1 - 0.6 * sw : 1), transform: `translateY(${(1 - p) * 26}px)`, color: h.strike ? C.sos : C.text }}>
                {h.w}
                {h.strike && <span style={{ position: 'absolute', left: -4, top: '52%', height: 7, borderRadius: 4, background: C.sos, width: `${sw * 108}%` }} />}
              </span>
            );
          })}
        </div>

        <Appear at={cleanAt} y={40} style={{ marginTop: 40 }}>
          <div style={{ borderRadius: 30, border: `4px solid ${C.success}`, background: '#effaf2', padding: '26px 34px' }}>
            <Pill bg={C.primary} color={C.accent} size={20}>
              AGENT READS
            </Pill>
            <div style={{ fontSize: 50, fontWeight: 700, marginTop: 14, color: C.text }}>B positive blood chahiye, do units, AIIMS hospital mein</div>
          </div>
        </Appear>

        <div style={{ display: 'flex', gap: 22, marginTop: 34 }}>
          {[
            ['Blood group', 'B+'],
            ['Units', '2'],
            ['Hospital', 'AIIMS hospital'],
          ].map(([k, v], i) => (
            <Appear key={k} at={slotAt + i * 0.35} y={30}>
              <div style={{ background: C.accentSoft, border: `3px solid ${C.accent}`, borderRadius: 24, padding: '16px 26px', minWidth: 230 }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: C.accentDark, letterSpacing: 1 }}>{k.toUpperCase()}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 40, fontWeight: 700, marginTop: 4 }}>
                  <CircleCheck size={34} color={C.success} /> {v}
                </div>
              </div>
              <Sfx name="tick" at={slotAt + i * 0.35 + 0.2} volume={0.45} />
            </Appear>
          ))}
          <Appear at={firstTry} y={20} scale={0.6}>
            <div style={{ height: '100%', display: 'grid', placeItems: 'center', background: C.success, color: '#fff', borderRadius: 24, padding: '0 30px', fontSize: 40, fontWeight: 700 }}>First try</div>
          </Appear>
        </div>
      </div>
    </SceneShell>
  );
};

/* ============================================================ S05 · SOS agent */

const AID = ['Patient ko bithayein, kapde dheele karein', 'Allergy na ho to ek aspirin chabane dein', 'Behosh ho aur saans na le to CPR shuru karein'];

export const S05: React.FC<SceneProps> = ({ lines }) => {
  const t = useT();
  const u = cue(lines, '05a-user');
  const a = cue(lines, '05b-agent');
  const n = cue(lines, '05c-narrator');
  const live = u.end + 0.1;
  const userTalking = t >= u.start && t <= u.end;
  return (
    <SceneShell>
      <Sfx name="siren" at={live} volume={0.25} />
      <Sfx name="notify" at={n.start + 0.55 * n.dur} volume={0.45} />

      {/* agent workspace */}
      <Card style={{ position: 'absolute', left: 80, top: 70, width: 1000, height: 800, padding: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <Pill bg={C.sos} color="#fff" size={22}>
            <Siren size={22} /> SOS AGENT · LIVE
          </Pill>
          <span style={{ fontSize: 40, fontWeight: 700, opacity: ramp(t, live, live + 0.3) }}>Chest pain / heart</span>
        </div>
        <Appear at={live + 0.2} y={20} style={{ marginTop: 26 }}>
          <div style={{ background: C.sosSoft, color: C.sos, borderRadius: 20, padding: '18px 24px', fontSize: 28, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 14 }}>
            <Siren size={30} /> Critical: ambulance first · call 112 if needed
          </div>
        </Appear>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 30 }}>
          <CheckRow at={a.start + 0.05} label="Nearest ambulance dispatched" sub="ETA 6 min" />
          <CheckRow at={a.start + 0.3 * a.dur} label="Nearest hospital alerted" sub="Bed + emergency team ready" />
          <CheckRow at={a.start + 0.55 * a.dur} label="First aid read aloud" sub="In the caller’s language" />
          <CheckRow at={n.start + 0.55 * n.dur} label="Family alerted on WhatsApp" sub="Live status link" />
        </div>
        <Appear at={a.start + 0.62 * a.dur} y={30} style={{ marginTop: 30 }}>
          <div style={{ background: C.accentSoft, borderRadius: 24, padding: '20px 26px' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: C.accentDark, letterSpacing: 1 }}>FIRST AID · SPOKEN</div>
            {AID.map((s, i) => (
              <div key={s} style={{ display: 'flex', gap: 14, fontSize: 26, marginTop: 10, opacity: ramp(t, a.start + (0.65 + i * 0.1) * a.dur, a.start + (0.7 + i * 0.1) * a.dur) }}>
                <b style={{ color: C.primary }}>{i + 1}.</b> {s}
              </div>
            ))}
          </div>
        </Appear>
      </Card>

      {/* chat */}
      <div style={{ position: 'absolute', left: 1130, top: 70, width: 710, height: 800, borderRadius: 36, overflow: 'hidden', background: C.bg, border: `2px solid ${C.border}`, boxShadow: '0 18px 40px rgba(28,40,32,0.08)' }}>
        <div style={{ background: C.primary, color: '#fff', padding: '24px 30px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ width: 58, height: 58, borderRadius: '50%', background: C.accent, display: 'grid', placeItems: 'center' }}>
            <HeartPulse size={30} color={C.dark} />
          </span>
          <div>
            <div style={{ fontSize: 30, fontWeight: 700 }}>HelpMe Agent</div>
            <div style={{ fontSize: 19, color: C.accent }}>Voice agent · hands-free</div>
          </div>
        </div>
        <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Bubble side="agent" at={0.3} size={24}>
            Namaste! Bataiye, kya hua hai?
          </Bubble>
          <Bubble side="user" at={u.start} size={26}>
            Papa ko chest pain ho raha hai, saans nahi aa rahi!
          </Bubble>
          <Bubble side="agent" at={a.start} size={24}>
            <Typed text="Abhi nearest ambulance bula raha hoon aur hospital ko alert kar raha hoon. Tab tak, patient ko bithayein aur kapde dheele karein." at={a.start} dur={a.dur * 0.9} />
          </Bubble>
        </div>
        <div style={{ position: 'absolute', bottom: 24, left: 28, right: 28, height: 92, borderRadius: 46, background: '#fff', border: `2px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: 20, padding: '0 22px' }}>
          <span style={{ width: 62, height: 62, borderRadius: '50%', background: userTalking ? C.sos : C.primary, display: 'grid', placeItems: 'center' }}>
            <Ambulance size={30} color="#fff" />
          </span>
          <Wave active={userTalking || (t >= a.start && t <= a.end)} color={userTalking ? C.sos : C.primary} bars={22} h={50} w={7} />
        </div>
      </div>
      <Footnote>Demo: ambulance dispatch and WhatsApp alerts are simulated</Footnote>
    </SceneShell>
  );
};

/* ============================================================ S06 · blood */

const DONORS: { name: string; g: string; ok: boolean; shirt: string; skin: string }[] = [
  { name: 'Karan', g: 'B+', ok: true, shirt: '#2e4a36', skin: '#c98b62' },
  { name: 'Asha', g: 'O−', ok: true, shirt: '#d98c0a', skin: '#a8714e' },
  { name: 'Imran', g: 'O+', ok: true, shirt: '#3d6b8f', skin: '#b67b55' },
  { name: 'Neha', g: 'B−', ok: true, shirt: '#8e4f7a', skin: '#d29b74' },
  { name: 'Vikram', g: 'B+', ok: true, shirt: '#1f3626', skin: '#b07650' },
  { name: 'Priya', g: 'O+', ok: true, shirt: '#c2410c', skin: '#c88a64' },
  { name: 'Rohit', g: 'A+', ok: false, shirt: '#6b7280', skin: '#c08560' },
  { name: 'Sara', g: 'AB+', ok: false, shirt: '#6b7280', skin: '#a56d4a' },
];

export const S06: React.FC<SceneProps> = ({ lines }) => {
  const t = useT();
  const n = cue(lines, '06a-narrator');
  const a = cue(lines, '06b-agent');
  const L = n.dur;
  const pins = [
    { x: 300, y: 250, l: '1.2 km' },
    { x: 690, y: 210, l: '' },
    { x: 760, y: 560, l: '' },
    { x: 240, y: 600, l: '' },
  ];
  const pinAt = (i: number) => n.start + 0.2 * L + i * 0.3;
  const donorAt = (i: number) => n.start + 0.5 * L + i * 0.14;
  return (
    <SceneShell>
      {pins.map((_, i) => (
        <Sfx key={i} name="pop" at={pinAt(i)} volume={0.45} />
      ))}
      <Sfx name="notify" at={donorAt(0) + 0.2} volume={0.4} />
      <Sfx name="success" at={a.start + 0.2} volume={0.5} />

      <Appear at={0.1} x={-60} y={0} style={{ position: 'absolute', left: 80, top: 70 }}>
        <FlatMap w={1000} h={800}>
          <div style={{ position: 'absolute', left: 500 - 18, top: 400 - 18, width: 36, height: 36, borderRadius: '50%', background: '#3b82f6', border: '6px solid #fff', boxShadow: '0 0 0 14px rgba(59,130,246,0.2)' }} />
          {pins.map((p, i) => (
            <Pin key={i} x={p.x} y={p.y} at={pinAt(i)} color={C.sos} icon={<Droplet size={30} color="#fff" fill="#fff" />} label={p.l ? `Blood bank · ${p.l}` : undefined} />
          ))}
          <div style={{ position: 'absolute', left: 24, top: 24 }}>
            <Pill bg="#fff" color={C.primary} size={22}>
              <Droplet size={22} color={C.sos} /> 4 real blood banks nearby
            </Pill>
          </div>
        </FlatMap>
      </Appear>

      <div style={{ position: 'absolute', left: 1130, top: 70, width: 710 }}>
        <Appear at={n.start + 0.05 * L} y={30}>
          <Card style={{ padding: 30 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 24, fontWeight: 700, color: C.muted }}>REQUEST #964924</span>
              <Pill bg={C.sosSoft} color={C.sos} size={20}>
                LIVE
              </Pill>
            </div>
            <div style={{ fontSize: 56, fontWeight: 700, marginTop: 8 }}>B+ · 2 units</div>
            <div style={{ fontSize: 24, color: C.muted }}>AIIMS hospital</div>
          </Card>
        </Appear>
        <div style={{ fontSize: 24, fontWeight: 700, color: C.accentDark, letterSpacing: 1, marginTop: 30, opacity: ramp(t, donorAt(0) - 0.3, donorAt(0)) }}>
          COMPATIBLE DONORS ONLY
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 14 }}>
          {DONORS.map((d, i) => {
            const p = pop(t, donorAt(i));
            return (
              <div key={d.name} style={{ opacity: Math.min(1, p * 1.5) * (d.ok ? 1 : 0.45), transform: `scale(${0.85 + 0.15 * p})`, background: '#fff', borderRadius: 22, border: `3px solid ${d.ok ? C.success : C.border}`, padding: '12px 6px', textAlign: 'center' }}>
                <Person shirt={d.shirt} skin={d.skin} size={58} />
                <div style={{ fontSize: 22, fontWeight: 700 }}>{d.name}</div>
                <Pill bg={d.ok ? C.sosSoft : C.border} color={d.ok ? C.sos : C.muted} size={18}>
                  {d.g}
                </Pill>
                <div style={{ fontSize: 17, fontWeight: 600, marginTop: 6, color: d.ok ? C.success : C.muted }}>{d.ok ? 'Alerted' : 'Not compatible'}</div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 22 }}>
          <Bubble side="agent" at={a.start} size={26} maxWidth={710}>
            Ho gaya. 4 blood banks mile, aur 6 compatible donors ko alert bhej diya hai.
          </Bubble>
        </div>
      </div>
      <Footnote>Blood banks: OpenStreetMap · donors: demo</Footnote>
    </SceneShell>
  );
};

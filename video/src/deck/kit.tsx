import { CircleCheck, CircleMinus, CircleX, HeartPulse, type LucideIcon } from 'lucide-react';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT } from '../ui';
import { AUTHOR, TOTAL_SLIDES } from './data';

export const W = 1920;
export const H = 1080;
export const PAD = 90;

/* ------------------------------------------------------------ frame */

export const Slide: React.FC<{
  n: number;
  eyebrow?: string;
  title?: React.ReactNode;
  dark?: boolean;
  sources?: string;
  children: React.ReactNode;
}> = ({ n, eyebrow, title, dark, sources, children }) => {
  const fg = dark ? '#fff' : C.text;
  const sub = dark ? 'rgba(255,255,255,0.55)' : C.muted;
  return (
    <AbsoluteFill style={{ background: dark ? C.dark : C.bg, fontFamily: FONT, color: fg, overflow: 'hidden' }}>
      {/* soft flat shapes */}
      <div style={{ position: 'absolute', width: 820, height: 820, borderRadius: '50%', background: dark ? 'rgba(245,166,35,0.06)' : 'rgba(46,74,54,0.045)', right: -300, top: -380 }} />
      <div style={{ position: 'absolute', width: 560, height: 560, borderRadius: '50%', background: dark ? 'rgba(255,255,255,0.03)' : 'rgba(245,166,35,0.07)', left: -260, bottom: -300 }} />
      <div style={{ position: 'absolute', left: 0, top: 0, height: 10, width: `${(n / TOTAL_SLIDES) * 100}%`, background: C.accent }} />

      {(eyebrow || title) && (
        <div style={{ position: 'absolute', left: PAD, top: 64, right: PAD }}>
          {eyebrow && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 700, color: C.accentDark, letterSpacing: 1.5, textTransform: 'uppercase' }}>
              <span style={{ width: 36, height: 5, borderRadius: 4, background: C.accent }} />
              {eyebrow}
            </div>
          )}
          {title && <div style={{ fontSize: 60, fontWeight: 700, letterSpacing: -1.2, lineHeight: 1.08, marginTop: 12, color: fg }}>{title}</div>}
        </div>
      )}

      <div style={{ position: 'absolute', left: PAD, right: PAD, top: 250, bottom: 110 }}>{children}</div>

      {/* footer */}
      <div style={{ position: 'absolute', left: PAD, right: PAD, bottom: 34, display: 'flex', alignItems: 'center', gap: 16, fontSize: 18, color: sub }}>
        <span style={{ width: 34, height: 34, borderRadius: '50%', background: C.accent, display: 'grid', placeItems: 'center' }}>
          <HeartPulse size={20} color={C.dark} strokeWidth={2.4} />
        </span>
        <b style={{ color: fg, fontSize: 20 }}>HelpMe</b>
        <span>India Runs on Voice · {AUTHOR}</span>
        {sources && <span style={{ marginLeft: 24, fontSize: 15, opacity: 0.9, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Sources: {sources}</span>}
        <span style={{ marginLeft: 'auto', fontWeight: 700, color: fg }}>
          {String(n).padStart(2, '0')} / {TOTAL_SLIDES}
        </span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ pieces */

export const Box: React.FC<{ style?: React.CSSProperties; children: React.ReactNode; dark?: boolean }> = ({ style, children, dark }) => (
  <div
    style={{
      background: dark ? 'rgba(255,255,255,0.06)' : C.surface,
      border: `2px solid ${dark ? 'rgba(255,255,255,0.1)' : C.border}`,
      borderRadius: 30,
      padding: 30,
      boxShadow: dark ? 'none' : '0 14px 34px rgba(28,40,32,0.06)',
      ...style,
    }}
  >
    {children}
  </div>
);

export const IconTile: React.FC<{ icon: LucideIcon; bg?: string; fg?: string; size?: number }> = ({ icon: Icon, bg = C.primary, fg = '#fff', size = 64 }) => (
  <span style={{ width: size, height: size, borderRadius: size * 0.28, background: bg, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
    <Icon size={size * 0.52} color={fg} strokeWidth={2.2} />
  </span>
);

export const Stat: React.FC<{ n: string; label: string; src?: string; color?: string; dark?: boolean; size?: number; style?: React.CSSProperties }> = ({
  n,
  label,
  src,
  color = C.accentDark,
  dark,
  size = 92,
  style,
}) => (
  <Box dark={dark} style={{ display: 'flex', flexDirection: 'column', ...style }}>
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1, color, letterSpacing: -2 }}>{n}</div>
    <div style={{ fontSize: 28, fontWeight: 600, marginTop: 14, lineHeight: 1.25 }}>{label}</div>
    {src && <div style={{ fontSize: 17, color: dark ? 'rgba(255,255,255,0.5)' : C.muted, marginTop: 'auto', paddingTop: 12 }}>{src}</div>}
  </Box>
);

export const Bullets: React.FC<{ items: React.ReactNode[]; size?: number; gap?: number; dark?: boolean; color?: string }> = ({ items, size = 27, gap = 14, dark, color = C.accent }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap }}>
    {items.map((it, i) => (
      <div key={i} style={{ display: 'flex', gap: 14, fontSize: size, lineHeight: 1.3, color: dark ? '#fff' : C.text }}>
        <span style={{ width: size * 0.38, height: size * 0.38, borderRadius: '50%', background: color, marginTop: size * 0.42, flexShrink: 0 }} />
        <span>{it}</span>
      </div>
    ))}
  </div>
);

export const Tag: React.FC<{ children: React.ReactNode; bg?: string; fg?: string; size?: number }> = ({ children, bg = C.accentSoft, fg = C.accentDark, size = 20 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: bg, color: fg, borderRadius: 999, padding: `${size * 0.3}px ${size * 0.75}px`, fontSize: size, fontWeight: 700, whiteSpace: 'nowrap' }}>
    {children}
  </span>
);

/** Horizontal bars, values scaled to the largest. */
export const Bars: React.FC<{ rows: { label: string; value: number; shown: string; color?: string }[]; width?: number; size?: number }> = ({ rows, width = 700, size = 24 }) => {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {rows.map((r) => (
        <div key={r.label}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: size, fontWeight: 600 }}>
            <span>{r.label}</span>
            <b>{r.shown}</b>
          </div>
          <div style={{ marginTop: 6, width, height: size * 0.9, borderRadius: 999, background: '#e9eee5' }}>
            <div style={{ width: `${Math.max(2, (r.value / max) * 100)}%`, height: '100%', borderRadius: 999, background: r.color ?? C.primary }} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const Mark: React.FC<{ v: 'yes' | 'part' | 'no'; size?: number }> = ({ v, size = 34 }) =>
  v === 'yes' ? <CircleCheck size={size} color={C.success} strokeWidth={2.4} /> : v === 'part' ? <CircleMinus size={size} color={C.accentDark} strokeWidth={2.4} /> : <CircleX size={size} color="#b8c0b9" strokeWidth={2.2} />;

type IconLike = React.ComponentType<{ size?: number; strokeWidth?: number }>;

/** GitHub mark (lucide no longer ships brand icons). */
export const GithubIcon: React.FC<{ size?: number; strokeWidth?: number }> = ({ size = 24 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden>
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);

/** Button-looking link drawn exactly where the PDF link annotation goes. */
export const LinkPill: React.FC<{ x: number; y: number; w: number; h: number; icon: IconLike; label: string; sub?: string; dark?: boolean; filled?: boolean }> = ({
  x,
  y,
  w,
  h,
  icon: Icon,
  label,
  sub,
  dark,
  filled,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: h / 2,
      background: filled ? C.accent : dark ? 'rgba(255,255,255,0.1)' : C.surface,
      border: filled ? 'none' : `2px solid ${dark ? 'rgba(255,255,255,0.18)' : C.border}`,
      color: filled ? C.dark : dark ? '#fff' : C.text,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '0 26px',
      boxSizing: 'border-box',
    }}
  >
    <Icon size={h * 0.4} strokeWidth={2.4} />
    <div style={{ lineHeight: 1.1, overflow: 'hidden' }}>
      <div style={{ fontSize: h * 0.3, fontWeight: 700 }}>{label}</div>
      {sub && <div style={{ fontSize: h * 0.22, opacity: 0.75, whiteSpace: 'nowrap' }}>{sub}</div>}
    </div>
  </div>
);

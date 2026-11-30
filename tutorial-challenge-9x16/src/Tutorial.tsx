import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {FONT64} from './fonts64';
import SHOTS from '../scripts/shots.json';

// Petal Pop! Tutorial Challenge — 9:16 promo. VO AI (Nas) + SFX, footage C3769.
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const LEAD = 0.2; // VO mula pada 0.2 s
export const END = 49.6; // kad akhir mula
export const TOTAL = 52.8;
const v = (t: number) => t + LEAD; // masa VO -> masa komposisi

const C = {maroon: '#8C1D43', deep: '#6A1232', rose: '#B83A64', pink: '#F7D9E1', blush: '#FCEEF2', petal: '#F4B8C8', petal2: '#EE9DB4', white: '#FFFFFF', gold: '#E2B25A', char: '#4A2A33'};
const fr = (s: number) => Math.round(s * FPS);
const a = (p: string) => staticFile(`tc/${p}`);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = Easing.out(Easing.cubic);
const SOFTBACK = Easing.out(Easing.back(1.25));
const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- fonts ----------
const FONTS: [string, string, string][] = [
  ['Dream Avenue', 'DreamAvenue', '400'],
  ['Cinzel', 'Cinzel', '400 900'],
  ['Great Vibes', 'GreatVibes', '400'],
  ['Poppins', 'PoppinsR', '400'],
  ['Poppins', 'PoppinsM', '500'],
  ['Poppins', 'PoppinsSB', '600'],
  ['Poppins', 'PoppinsB', '700'],
  ['Poppins', 'PoppinsXB', '800'],
];
let fontsP: Promise<unknown> | null = null;
const loadFonts = () => {
  if (!fontsP) {
    const all = Promise.all(FONTS.map(([fam, f, wt]) => new FontFace(fam, `url(data:font/ttf;base64,${FONT64[f]})`, {weight: wt}).load().then((ff) => document.fonts.add(ff))));
    fontsP = Promise.race([all, new Promise((r) => setTimeout(r, 15000))]).catch(() => null);
  }
  return fontsP;
};
const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts', {timeoutInMilliseconds: 60000}));
  React.useEffect(() => {
    loadFonts().then(() => continueRender(h));
  }, [h]);
};
const SERIF = 'Cinzel, serif';
const SCRIPT = '"Great Vibes", cursive';
const POP = 'Poppins, sans-serif';
const DREAM = '"Dream Avenue", serif';

// ---------- helpers ----------
const useT = () => useCurrentFrame() / FPS;
const pIn = (t: number, at: number, d = 0.45, e = OUT) => interpolate(t, [at, at + d], [0, 1], {...clamp, easing: e});
const pOut = (t: number, at: number, d = 0.3) => interpolate(t, [at - d, at], [1, 0], {...clamp, easing: Easing.in(Easing.cubic)});

// Pop masuk: skala + naik + pudar
const Pop: React.FC<{at: number; out?: number; children: React.ReactNode; style?: React.CSSProperties; from?: number}> = ({at, out, children, style, from = 0.6}) => {
  const t = useT();
  const p = pIn(t, at, 0.42, SOFTBACK);
  const o = Math.min(pIn(t, at, 0.2), out ? pOut(t, out) : 1);
  return <div style={{...style, opacity: o, transform: `${style?.transform ?? ''} translateY(${(1 - p) * 30}px) scale(${from + (1 - from) * p})`}}>{children}</div>;
};

// Calitan berus kasar (macam poster)
const Brush: React.FC<{w: number; h: number; color?: string; seed?: number; p: number}> = ({w, h, color = C.maroon, seed = 1, p}) => {
  const pts: string[] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * w},${h * (0.06 + rnd(seed + i) * 0.1)}`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * w},${h * (0.84 + rnd(seed + 40 + i) * 0.12)}`);
  // hujung koyak
  const tail = Array.from({length: 7}, (_, i) => `${w - rnd(seed + 90 + i) * w * 0.07},${(h * (i + 0.5)) / 7}`);
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}}>
      <polygon points={[...pts, ...tail].join(' ')} fill={color} />
      {Array.from({length: 5}, (_, i) => (
        <rect key={i} x={w * (0.05 + rnd(seed + 200 + i) * 0.7)} y={h * (0.2 + i * 0.13)} width={w * (0.15 + rnd(seed + 300 + i) * 0.2)} height={2} fill="rgba(255,255,255,0.10)" />
      ))}
    </svg>
  );
};

// Teks atas calitan berus
const BrushLabel: React.FC<{at: number; out?: number; w: number; h: number; children: React.ReactNode; x: number; y: number; seed?: number; rot?: number}> = ({at, out, w, h, children, x, y, seed = 3, rot = -4}) => {
  const t = useT();
  const p = pIn(t, at, 0.4);
  const tp = pIn(t, at + 0.18, 0.4);
  const o = out ? pOut(t, out) : 1;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, opacity: o}}>
      <Brush w={w} h={h} p={p} seed={seed} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: tp, transform: `translateY(${(1 - tp) * 14}px)`}}>{children}</div>
    </div>
  );
};

// Bunga 5 kelopak (vektor)
const Flower: React.FC<{size: number; color?: string; center?: string; rot?: number}> = ({size, color = C.petal, center = C.gold, rot = 0}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{transform: `rotate(${rot}deg)`, overflow: 'visible'}}>
    {[0, 72, 144, 216, 288].map((r) => (
      <g key={r} transform={`rotate(${r})`}>
        <path d="M0,-4 C14,-18 16,-40 0,-48 C-16,-40 -14,-18 0,-4Z" fill={color} />
        <path d="M0,-8 L0,-38" stroke="rgba(255,255,255,0.55)" strokeWidth={1.5} />
      </g>
    ))}
    <circle r={6} fill={center} />
    {Array.from({length: 8}, (_, i) => (
      <circle key={i} cx={Math.cos(i * 0.785) * 11} cy={Math.sin(i * 0.785) * 11} r={1.8} fill={center} />
    ))}
  </svg>
);
const Petal: React.FC<{size: number; color: string; rot: number}> = ({size, color, rot}) => (
  <svg width={size} height={size * 1.4} viewBox="-20 -28 40 56" style={{transform: `rotate(${rot}deg)`}}>
    <path d="M0,26 C18,10 16,-16 0,-26 C-16,-16 -18,10 0,26Z" fill={color} />
  </svg>
);

// Kelopak terapung + bunga di bucu
const Petals: React.FC<{count?: number; seed?: number; corners?: boolean; opacity?: number}> = ({count = 14, seed = 5, corners = true, opacity = 1}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      {Array.from({length: count}, (_, i) => {
        const sp = 40 + rnd(seed + i) * 60;
        const x = rnd(seed + i * 3) * W + Math.sin(t * 0.8 + i) * 40;
        const y = ((rnd(seed + i * 7) * (H + 200) + t * sp) % (H + 200)) - 100;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, opacity: 0.85}}>
            <Petal size={18 + rnd(seed + i * 11) * 26} color={i % 3 ? C.petal : C.petal2} rot={t * 40 * (i % 2 ? 1 : -1) + i * 37} />
          </div>
        );
      })}
      {corners && (
        <>
          <div style={{position: 'absolute', left: -90, top: -70}}><Flower size={300} rot={10 + Math.sin(t) * 4} /></div>
          <div style={{position: 'absolute', right: -80, top: 1500}}><Flower size={260} color={C.petal2} rot={-20 + Math.sin(t * 0.9) * 4} /></div>
          <div style={{position: 'absolute', left: -60, top: 1660}}><Flower size={200} rot={30 + Math.sin(t * 1.1) * 5} /></div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ---------- footage ----------
type Shot = {id: string; t0: number; t1: number; src: number; sp: number; z: number; cx: number; cy: number};
const Clip: React.FC<{s: Shot; frame?: boolean}> = ({s, frame}) => {
  const lt = useCurrentFrame() / FPS; // masa tempatan dalam Sequence shot
  const push = 1 + 0.04 * (lt / (s.t1 - s.t0));
  const z = s.z * push;
  const fade = interpolate(lt, [0, 0.18], [0, 1], clamp);
  const ox = (0.5 - s.cx) * 100 * (z - 1) / z;
  const oy = (0.5 - s.cy) * 100 * (z - 1) / z;
  return (
    <AbsoluteFill style={{opacity: frame ? 1 : fade, overflow: 'hidden'}}>
      <OffthreadVideo src={a(`clips/${s.id}.mp4`)} muted playbackRate={s.sp} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z}) translate(${ox}%, ${oy}%)`}} />
    </AbsoluteFill>
  );
};
const ShotSeq: React.FC<{ids: string[]; frame?: boolean}> = ({ids, frame}) => (
  <>
    {(SHOTS as Shot[]).filter((s) => ids.includes(s.id)).map((s) => (
      <Sequence key={s.id} from={fr(s.t0)} durationInFrames={fr(s.t1) - fr(s.t0)} layout="none">
        <Clip s={s} frame={frame} />
      </Sequence>
    ))}
  </>
);

// ---------- layouts ----------
// Penuh: video penuh + kabus merah jambu di bawah untuk teks
const FullBleed: React.FC<{ids: string[]; t0: number; t1: number; fogFrom?: number}> = ({ids, fogFrom = 1020}) => (
  <AbsoluteFill>
    <ShotSeq ids={ids} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(252,238,242,0) ${fogFrom}px, rgba(252,238,242,0.78) ${fogFrom + 260}px, rgba(252,238,242,0.95) ${fogFrom + 520}px)`}} />
  </AbsoluteFill>
);

// Split: latar merah jambu, video dalam bingkai gerbang di atas, kad maklumat di bawah
const ARCH = {x: 150, y: 120, w: 780, h: 900};
const Split: React.FC<{ids: string[]; t0: number; t1: number}> = ({ids, t0, t1}) => {
  const t = useT();
  const p = pIn(t, t0, 0.6);
  const o = pOut(t, t1, 0.25);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, ${C.blush}, ${C.pink})`, opacity: o}}>
      <Petals count={10} seed={t0} />
      <div
        style={{
          position: 'absolute', left: ARCH.x, top: ARCH.y, width: ARCH.w, height: ARCH.h, borderRadius: `${ARCH.w / 2}px ${ARCH.w / 2}px 36px 36px`, overflow: 'hidden',
          border: `10px solid ${C.white}`, boxShadow: '0 24px 60px rgba(140,29,67,0.25)', transform: `translateY(${(1 - p) * 60}px) scale(${0.94 + 0.06 * p})`, opacity: p,
        }}
      >
        <div style={{position: 'absolute', left: -ARCH.x, top: -ARCH.y - 80, width: W, height: H}}>
          <ShotSeq ids={ids} frame />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- ikon garis ----------
const ico = {stroke: C.maroon, strokeWidth: 6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const Icon: React.FC<{name: string; size?: number; color?: string}> = ({name, size = 110, color = C.maroon}) => {
  const s = {...ico, stroke: color};
  const g: Record<string, React.ReactNode> = {
    cart: (<><path d="M8 18h14l12 44h40l10-30H28" {...s} /><circle cx="40" cy="78" r="6" {...s} /><circle cx="70" cy="78" r="6" {...s} /></>),
    play: (<><rect x="10" y="20" width="80" height="60" rx="12" {...s} /><path d="M42 36l20 14-20 14z" {...s} /></>),
    ig: (<><rect x="14" y="14" width="72" height="72" rx="20" {...s} /><circle cx="50" cy="50" r="17" {...s} /><circle cx="70" cy="30" r="3" fill={color} /></>),
    tt: (<path d="M56 14v48a16 16 0 1 1-16-16M56 14c2 12 10 20 22 21" {...s} />),
    tag: (<><circle cx="42" cy="34" r="16" {...s} /><path d="M14 84c2-18 14-28 28-28s26 10 28 28" {...s} /><path d="M78 40v24M66 52h24" {...s} /></>),
    hash: (<path d="M38 14l-8 72M68 14l-8 72M18 36h66M14 64h66" {...s} />),
    heart: (<path d="M50 82S14 60 14 36a18 18 0 0 1 36-6 18 18 0 0 1 36 6c0 24-36 46-36 46z" {...s} />),
    chat: (<path d="M50 18c22 0 38 13 38 30S72 78 50 78c-6 0-11-1-16-3L16 84l6-15c-4-6-8-13-8-21 0-17 14-30 36-30z" {...s} />),
    share: (<path d="M56 22l30 26-30 26V60c-22 0-36 6-44 20 2-24 16-40 44-42z" {...s} />),
    cal: (<><rect x="12" y="20" width="76" height="66" rx="10" {...s} /><path d="M12 40h76M32 12v16M68 12v16" {...s} />{[0, 1, 2].map((i) => [0, 1].map((j) => <rect key={`${i}${j}`} x={26 + i * 18} y={52 + j * 16} width="8" height="6" fill={color} />))}</>),
    gift: (<><rect x="14" y="38" width="72" height="48" rx="4" {...s} /><path d="M10 38h80M50 38v48M50 38c-6-14-26-22-28-10s22 10 28 10c6 0 30 2 28-10s-22-4-28 10" {...s} /></>),
  };
  return <svg width={size} height={size} viewBox="0 0 100 100">{g[name]}</svg>;
};

// Kad langkah (macam kotak "How to join" dalam poster)
const StepCard: React.FC<{at: number; out: number; n: number; icon: string | string[]; title: string; sub?: React.ReactNode; y?: number; subStyle?: React.CSSProperties; titleSize?: number}> = ({at, out, n, icon, title, sub, y = 1090, subStyle, titleSize = 56}) => {
  const t = useT();
  const p = pIn(t, at, 0.45, SOFTBACK);
  const o = Math.min(pIn(t, at, 0.2), pOut(t, out, 0.25));
  const icons = Array.isArray(icon) ? icon : [icon];
  return (
    <div style={{position: 'absolute', left: 90, top: y, width: 900, height: 330, background: C.white, borderRadius: 40, boxShadow: '0 18px 50px rgba(140,29,67,0.18)', opacity: o, transform: `translateY(${(1 - p) * 50}px) scale(${0.9 + 0.1 * p})`, display: 'flex', alignItems: 'center', padding: '0 50px', gap: 40}}>
      <div style={{position: 'absolute', left: -18, top: -28, width: 84, height: 84, borderRadius: 42, background: C.maroon, color: C.white, fontFamily: POP, fontWeight: 800, fontSize: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `5px solid ${C.white}`}}>{n}</div>
      <div style={{display: 'flex', gap: 8, flexShrink: 0}}>
        {icons.map((ic, i) => (
          <div key={ic} style={{opacity: pIn(t, at + 0.1 + i * 0.64, 0.3), transform: `scale(${0.6 + 0.4 * pIn(t, at + 0.1 + i * 0.64, 0.35, SOFTBACK)})`}}>
            <Icon name={ic} size={icons.length > 1 ? 120 : 150} />
          </div>
        ))}
      </div>
      <div style={{fontFamily: POP, color: C.char}}>
        <div style={{fontWeight: 800, fontSize: titleSize, lineHeight: 1.08, color: C.maroon}}>{title}</div>
        {sub && <div style={{fontWeight: 500, fontSize: 36, lineHeight: 1.25, marginTop: 10, ...subStyle}}>{sub}</div>}
      </div>
    </div>
  );
};

// ---------- babak ----------
const Hook: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <FullBleed ids={['s01', 's02']} t0={0} t1={v(5.3)} />
      <Petals count={8} seed={2} corners={false} />
      <Pop at={v(0.1)} out={v(1.3)} style={{position: 'absolute', left: 0, width: W, top: 1180, textAlign: 'center', fontFamily: SCRIPT, fontSize: 150, color: C.maroon}}>Girls!</Pop>
      <div style={{position: 'absolute', left: 0, top: 0, opacity: pOut(t, v(5.25))}}>
        <BrushLabel at={v(1.3)} w={840} h={320} x={W / 2} y={1330} seed={11} rot={-3}>
          <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
            <Icon name="gift" size={120} color={C.white} />
            <div style={{fontFamily: POP, fontWeight: 800, fontStyle: 'italic', color: C.white, lineHeight: 0.95, transform: 'skewX(-8deg)'}}>
              <div style={{fontSize: 54}}>WIN</div>
              <div style={{fontSize: 92, color: '#FFE3EC'}}>RM300</div>
              <div style={{fontSize: 48}}>CASH!</div>
            </div>
          </div>
        </BrushLabel>
      </div>
    </AbsoluteFill>
  );
};

const Title: React.FC = () => {
  const t = useT();
  const tp = pIn(t, v(6.2), 0.6);
  return (
    <AbsoluteFill>
      <FullBleed ids={['s03']} t0={v(5.3)} t1={v(8.7)} fogFrom={880} />
      <Petals count={12} seed={9} />
      <div style={{position: 'absolute', top: 1110, width: W, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 150, color: C.maroon, letterSpacing: 2, opacity: tp, transform: `translateY(${(1 - tp) * 40}px)`, textShadow: '0 4px 18px rgba(255,255,255,0.8)'}}>
        {'PETAL POP!'.split('').map((ch, i) => (
          <span key={i} style={{display: 'inline-block', opacity: pIn(t, v(6.25) + i * 0.04, 0.3), transform: `translateY(${(1 - pIn(t, v(6.25) + i * 0.04, 0.4, SOFTBACK)) * 50}px)`}}>{ch === ' ' ? ' ' : ch}</span>
        ))}
      </div>
      <BrushLabel at={v(7.25)} w={940} h={220} x={W / 2} y={1395} seed={21} rot={-3}>
        <div style={{fontFamily: SCRIPT, fontSize: 130, color: C.white, marginTop: 10}}>Tutorial Challenge</div>
      </BrushLabel>
    </AbsoluteFill>
  );
};

const OpenAll: React.FC = () => (
  <AbsoluteFill>
    <FullBleed ids={['s04', 's05']} t0={v(8.65)} t1={v(13.2)} />
    <Petals count={8} seed={14} corners={false} />
    <Pop at={v(8.8)} out={v(10.95)} style={{position: 'absolute', top: 1150, width: W, textAlign: 'center', fontFamily: POP, fontWeight: 600, fontSize: 60, color: C.maroon}}>And guess what?</Pop>
    <Pop at={v(9.65)} out={v(10.95)} style={{position: 'absolute', top: 1260, left: 190, width: 700, height: 150, borderRadius: 75, background: C.maroon, color: C.white, fontFamily: POP, fontWeight: 800, fontStyle: 'italic', fontSize: 78, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 40px rgba(140,29,67,0.35)'}}>OPEN TO ALL!</Pop>
    <Pop at={v(11.0)} out={v(13.2)} style={{position: 'absolute', top: 1180, left: 160, width: 760, height: 160, background: C.maroon, color: C.white, fontFamily: POP, fontWeight: 800, fontSize: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', clipPath: 'polygon(6% 0, 100% 0, 94% 100%, 0 100%)'}}>HOW TO JOIN?</Pop>
    <Pop at={v(11.9)} out={v(13.2)} style={{position: 'absolute', top: 1370, width: W, textAlign: 'center', fontFamily: SCRIPT, fontSize: 96, color: C.maroon}}>senang je!</Pop>
  </AbsoluteFill>
);

const Steps12: React.FC = () => {
  const t = useT();
  const drops = [v(14.64), v(15.06), v(15.48), v(15.92)];
  return (
    <AbsoluteFill>
      <Split ids={['s06', 's07']} t0={v(13.1)} t1={v(19.15)} />
      <StepCard at={v(13.28)} out={v(16.45)} n={1} icon="cart" title="Purchase any Petal Pop!" titleSize={50} sub={<div style={{height: 56}} />} />
      <div style={{position: 'absolute', top: 1300, left: 300, display: 'flex', gap: 16, opacity: pOut(t, v(16.45), 0.25)}}>
        {drops.map((d, i) => (
          <div key={i} style={{opacity: pIn(t, d, 0.2), transform: `scale(${0.4 + 0.6 * pIn(t, d, 0.35, SOFTBACK)})`, background: C.pink, color: C.maroon, border: `3px solid ${C.maroon}`, borderRadius: 30, padding: '6px 20px', fontFamily: POP, fontWeight: 700, fontSize: 34}}>Drop {i + 1}</div>
        ))}
      </div>
      <StepCard at={v(16.48)} out={v(19.15)} n={2} icon="play" title="Create your own" sub="hijab tutorial video" />
    </AbsoluteFill>
  );
};

const Steps34: React.FC = () => (
  <AbsoluteFill>
    <Split ids={['s08', 's09']} t0={v(19.1)} t1={v(24.45)} />
    <StepCard at={v(19.24)} out={v(20.95)} n={3} icon={['ig', 'tt']} title="Post on" sub="Instagram & TikTok" />
    <StepCard at={v(21.0)} out={v(24.45)} n={4} icon="tag" title="Tag @nafesahq" sub="& invite us to COLLAB on your Instagram post" />
  </AbsoluteFill>
);

const Hashtag: React.FC = () => {
  const t = useT();
  const txt = '#PetalPopNafesaTutorial';
  const n = Math.round(interpolate(t, [v(26.24), v(28.2)], [0, txt.length], clamp));
  const caret = Math.floor(t * 3) % 2 === 0 && n < txt.length;
  return (
    <AbsoluteFill>
      <Split ids={['s10', 's11']} t0={v(24.4)} t1={v(28.8)} />
      <StepCard at={v(24.52)} out={v(28.8)} n={5} icon="hash" title="Use the hashtag" titleSize={50}
        sub={<span>{txt.slice(0, n)}<span style={{opacity: caret ? 1 : 0, color: C.maroon}}>|</span>{n === 0 ? '\u00A0' : ''}</span>}
        subStyle={{fontWeight: 800, fontSize: 44, color: C.rose, whiteSpace: 'nowrap'}} />
    </AbsoluteFill>
  );
};

const Winner: React.FC = () => {
  const t = useT();
  const items: [string, string, number][] = [['heart', 'Likes', v(31.04)], ['chat', 'Comments', v(31.72)], ['share', 'Shares', v(32.32)]];
  return (
    <AbsoluteFill>
      <Split ids={['s12', 's13']} t0={v(28.7)} t1={v(33.65)} />
      <div style={{opacity: pOut(t, v(33.65), 0.25)}}>
        <BrushLabel at={v(28.8)} w={520} h={170} x={360} y={1120} seed={33} rot={-5}>
          <div style={{fontFamily: SCRIPT, fontSize: 120, color: C.white, marginTop: 8}}>Winner:</div>
        </BrushLabel>
        <Pop at={v(29.6)} style={{position: 'absolute', top: 1060, left: 640, width: 360, fontFamily: POP, fontWeight: 700, fontStyle: 'italic', fontSize: 40, lineHeight: 1.15, color: C.char}}>highest engagement wins!</Pop>
        <div style={{position: 'absolute', top: 1270, left: 90, width: 900, height: 200, background: C.white, borderRadius: 40, boxShadow: '0 18px 50px rgba(140,29,67,0.18)', display: 'flex', justifyContent: 'space-around', alignItems: 'center', opacity: pIn(t, v(30.6), 0.3)}}>
          {items.map(([ic, lab, at]) => (
            <div key={lab} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: pIn(t, at, 0.2), transform: `scale(${0.5 + 0.5 * pIn(t, at, 0.4, SOFTBACK)})`}}>
              <Icon name={ic} size={96} />
              <div style={{fontFamily: POP, fontWeight: 600, fontSize: 36, color: C.char}}>{lab}</div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Prize: React.FC = () => (
  <AbsoluteFill>
    <FullBleed ids={['s14']} t0={v(33.6)} t1={v(35.7)} />
    <Petals count={16} seed={41} corners={false} />
    <BrushLabel at={v(33.75)} out={v(35.7)} w={920} h={360} x={W / 2} y={1300} seed={44} rot={-3}>
      <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
        <Icon name="gift" size={150} color={C.white} />
        <div style={{fontFamily: POP, fontWeight: 800, fontStyle: 'italic', color: C.white, lineHeight: 0.95, transform: 'skewX(-8deg)'}}>
          <div style={{fontSize: 72}}>WIN</div>
          <div style={{fontSize: 128, color: '#FFE3EC'}}>RM300</div>
          <div style={{fontSize: 64}}>CASH!</div>
        </div>
      </div>
    </BrushLabel>
  </AbsoluteFill>
);

const Period: React.FC = () => {
  const t = useT();
  const p = pIn(t, v(35.9), 0.5, SOFTBACK);
  const parts: [string, number][] = [['1', v(37.12)], [' – ', v(37.6)], ['10', v(37.92)], [' DECEMBER', v(38.32)], [' 2026', v(38.96)]];
  return (
    <AbsoluteFill>
      <FullBleed ids={['s15']} t0={v(35.7)} t1={v(40.4)} />
      <Petals count={10} seed={51} />
      <div style={{position: 'absolute', top: 1180, left: 60, width: 960, height: 250, borderRadius: 125, background: C.maroon, boxShadow: '0 18px 50px rgba(140,29,67,0.35)', display: 'flex', alignItems: 'center', padding: '0 50px', gap: 34, opacity: Math.min(pIn(t, v(35.9), 0.25), pOut(t, v(40.4), 0.25)), transform: `scale(${0.85 + 0.15 * p})`}}>
        <Icon name="cal" size={140} color={C.white} />
        <div style={{color: C.white, fontFamily: POP}}>
          <div style={{fontWeight: 500, fontSize: 40, letterSpacing: 3, opacity: 0.9}}>CHALLENGE PERIOD</div>
          <div style={{fontWeight: 700, fontSize: 64, whiteSpace: 'pre'}}>
            {parts.map(([s, at]) => (
              <span key={s} style={{opacity: pIn(t, at, 0.2), display: 'inline-block', transform: `translateY(${(1 - pIn(t, at, 0.35, SOFTBACK)) * 24}px)`}}>{s}</span>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <FullBleed ids={['s16', 's17']} t0={v(40.4)} t1={END} />
      <Petals count={18} seed={61} corners={false} />
      <Pop at={v(40.45)} out={v(44.1)} style={{position: 'absolute', top: 1130, width: W, textAlign: 'center', fontFamily: POP, fontWeight: 600, fontSize: 64, color: C.char}}>Don't just wear it,</Pop>
      <div style={{position: 'absolute', left: 0, top: 0, opacity: pOut(t, v(44.1))}}>
        <BrushLabel at={v(42.45)} w={1000} h={200} x={W / 2} y={1320} seed={66} rot={-3}>
          <div style={{fontFamily: SCRIPT, fontSize: 92, color: C.white, marginTop: 8}}>show us how you style it!</div>
        </BrushLabel>
      </div>
      <Pop at={v(44.2)} out={END} style={{position: 'absolute', top: 1120, width: W, textAlign: 'center', fontFamily: POP, fontWeight: 600, fontSize: 52, color: C.char}}>Get creative & have fun</Pop>
      <Pop at={v(45.76)} out={END} style={{position: 'absolute', top: 1210, width: W, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 84, color: C.maroon, lineHeight: 1.05}}>LET'S MAKE<br />PETAL POP VIRAL!</Pop>
      <Pop at={v(48.16)} out={END} style={{position: 'absolute', top: 1410, width: W, textAlign: 'center', fontFamily: SCRIPT, fontSize: 90, color: C.rose}}>Good luck, Nafesians!</Pop>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const t = useT();
  const p = pIn(t, END + 0.15, 0.9);
  const tg = pIn(t, END + 0.8, 0.8);
  const sweep = interpolate(t, [END + 1.0, END + 2.0], [-30, 130], clamp);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, ${C.blush}, ${C.pink})`, opacity: pIn(t, END, 0.35)}}>
      <Petals count={12} seed={71} />
      <div style={{position: 'absolute', left: 240, top: 560, width: 600, height: 418, opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${0.96 + 0.04 * p})`}}>
        <div style={{position: 'absolute', inset: 0, background: C.maroon, WebkitMaskImage: `url(${a('img/logo_olive.png')})`, WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'center'}} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${sweep - 12}%, rgba(255,230,240,0.85) ${sweep}%, transparent ${sweep + 12}%)`, WebkitMaskImage: `url(${a('img/logo_olive.png')})`, WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'center'}} />
      </div>
      <div style={{position: 'absolute', top: 1020, width: W, textAlign: 'center', fontFamily: DREAM, fontSize: 38, letterSpacing: '0.35em', color: C.maroon, opacity: tg}}>MODEST LUXURY</div>
      <div style={{position: 'absolute', top: 1110, width: W, textAlign: 'center', fontFamily: POP, fontWeight: 600, fontSize: 40, color: C.char, opacity: pIn(t, END + 1.2, 0.6)}}>#PetalPopNafesaTutorial · 1–10 Dec 2026</div>
    </AbsoluteFill>
  );
};

// ---------- SFX ----------
type S = [number, string, number];
const SFX: S[] = [
  [v(0.1), 'pop', 0.5], [v(1.3), 'swish', 0.45], [v(1.6), 'thud', 0.45], [v(5.3), 'whoosh', 0.35], [v(6.25), 'pop-small', 0.4], [v(7.25), 'swish', 0.45],
  [v(8.8), 'pop-small', 0.4], [v(9.65), 'pop', 0.5], [v(11.0), 'swish', 0.45], [v(13.1), 'whoosh', 0.35], [v(13.28), 'pop', 0.45],
  [v(14.64), 'tick', 0.5], [v(15.06), 'tick', 0.5], [v(15.48), 'tick', 0.5], [v(15.92), 'tick', 0.5], [v(16.48), 'pop', 0.45],
  [v(19.24), 'pop', 0.45], [v(19.9), 'pop-small', 0.4], [v(20.5), 'pop-small', 0.4], [v(21.0), 'pop', 0.45], [v(24.52), 'pop', 0.45],
  ...Array.from({length: 12}, (_, i): S => [v(26.24 + i * 0.16), 'tick', 0.25]),
  [v(28.8), 'swish', 0.45], [v(31.04), 'pop-small', 0.45], [v(31.72), 'pop-small', 0.45], [v(32.32), 'pop-small', 0.45], [v(33.75), 'swish', 0.45], [v(33.95), 'thud', 0.5],
  [v(35.9), 'whoosh', 0.35], [v(37.12), 'tick', 0.45], [v(37.92), 'tick', 0.45], [v(38.96), 'pop', 0.45], [v(40.45), 'pop-small', 0.4], [v(42.45), 'swish', 0.45],
  [v(45.76), 'pop', 0.45], [v(48.16), 'pop-small', 0.4], [END, 'whoosh', 0.35], [END + 1.0, 'notif', 0.3],
];

export const Tutorial: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  useFonts();
  const frame = useCurrentFrame();
  const scenes: [number, number, React.FC][] = [
    [0, v(5.3), Hook], [v(5.3), v(8.7), Title], [v(8.65), v(13.2), OpenAll], [v(13.1), v(19.15), Steps12], [v(19.1), v(24.45), Steps34],
    [v(24.4), v(28.8), Hashtag], [v(28.7), v(33.65), Winner], [v(33.6), v(35.7), Prize], [v(35.7), v(40.4), Period], [v(40.4), END + 0.4, Outro], [END, TOTAL, EndCard],
  ];
  return (
    <AbsoluteFill style={{background: C.blush}}>
      {scenes.map(([s, e, Comp], i) => (frame >= fr(s) && frame < fr(e) ? <Comp key={i} /> : null))}
      {withAudio && (
        <>
          <Sequence from={fr(LEAD)}><Audio src={a('vo.mp3')} /></Sequence>
          {SFX.map(([at, n, vol], i) => (
            <Sequence key={i} from={fr(at)} durationInFrames={fr(1.5)}><Audio src={a(`sfx-${n}.wav`)} volume={vol * 0.5} /></Sequence>
          ))}
        </>
      )}
    </AbsoluteFill>
  );
};


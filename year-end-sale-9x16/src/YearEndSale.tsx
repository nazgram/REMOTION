import {loadFont} from '@remotion/fonts';
import type {CSSProperties, ReactNode} from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {DURATION, FPS, T} from './timing';

loadFont({family: 'Poppins', url: staticFile('poppins-latin-500-normal.woff2'), weight: '500'});
loadFont({family: 'Poppins', url: staticFile('poppins-latin-800-normal.woff2'), weight: '800'});

const RED = '#c8002b';
const DARK = '#4a0010';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Seconds on the full video timeline, also inside a Sequence. */
const useTime = (sceneStart: number) => useCurrentFrame() / FPS + sceneStart;

/** 0 to 1 with a small overshoot, starting at `at` seconds. */
const usePop = (time: number, at: number, damping = 13) => {
  const {fps} = useVideoConfig();
  return spring({frame: (time - at) * fps, fps, config: {damping, stiffness: 190, mass: 0.7}});
};

const Scene = ({from, to, children}: {from: number; to: number; children: ReactNode}) => {
  const start = Math.round(from * FPS);
  return (
    <Sequence from={start} durationInFrames={Math.round(to * FPS) - start}>
      {children}
    </Sequence>
  );
};

const Text = ({
  children,
  size,
  top,
  style,
}: {
  children: ReactNode;
  size: number;
  top: number;
  style?: CSSProperties;
}) => (
  <div
    style={{
      position: 'absolute',
      left: 50,
      right: 50,
      top,
      textAlign: 'center',
      fontFamily: 'Poppins',
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.05,
      color: 'white',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Photo that fills its box and keeps drifting closer while it is on screen. */
const Photo = ({src, time, since, focus = '50% 40%'}: {src: string; time: number; since: number; focus?: string}) => (
  <Img
    src={staticFile(src)}
    style={{
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition: focus,
      transform: `scale(${1.03 + Math.max(0, time - since) * 0.022})`,
    }}
  />
);

const Name = ({children}: {children: ReactNode}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      padding: '90px 0 22px',
      background: 'linear-gradient(transparent, rgba(0,0,0,0.62))',
      color: 'white',
      textAlign: 'center',
      fontFamily: 'Poppins',
      fontWeight: 800,
      fontSize: 62,
      letterSpacing: 6,
    }}
  >
    {children}
  </div>
);

const Cover = ({start, line, lineAt}: {start: number; line: string; lineAt: number}) => {
  const time = useTime(start);
  const punch = interpolate(time - start, [0, 0.45], [1.22, 1], {...clamp, easing: Easing.out(Easing.exp)});
  const band = usePop(time, lineAt, 15);
  return (
    <AbsoluteFill style={{background: RED, overflow: 'hidden'}}>
      <Img
        src={staticFile('cover.jpg')}
        style={{
          position: 'absolute',
          height: 1970,
          left: -249,
          top: -30,
          transformOrigin: '50% 30%',
          transform: `scale(${punch + (time - start) * 0.006})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -60,
          right: -60,
          top: 1290,
          height: 190,
          background: RED,
          transform: `translateX(${(1 - band) * -1300}px) rotate(-3deg)`,
        }}
      >
        <Text size={line.length > 12 ? 82 : 128} top={line.length > 12 ? 52 : 28}>
          {line}
        </Text>
      </div>
    </AbsoluteFill>
  );
};

const Price = () => {
  const time = useTime(T.serendah);
  const enter = usePop(time, T.serendah, 18);
  const number = usePop(time, T.sepuluh, 10);
  const again = usePop(time, T.ya, 9);
  const shake = time > T.ya ? Math.sin((time - T.ya) * 70) * 14 * Math.exp(-(time - T.ya) * 7) : 0;
  return (
    <AbsoluteFill style={{background: RED, overflow: 'hidden'}}>
      <Text size={96} top={210} style={{transform: `translateY(${(1 - enter) * -300}px)`}}>
        SALE SERENDAH
      </Text>
      <Text
        size={360}
        top={320}
        style={{
          left: 0,
          right: 0,
          letterSpacing: -10,
          transform: `translateX(${shake}px) scale(${number * (1 + again * 0.09)})`,
        }}
      >
        RM10
      </Text>
      <Text size={40} top={770} style={{fontWeight: 500, opacity: interpolate(time, [T.sepuluh, T.sepuluh + 0.3], [0, 1], clamp)}}>
        Nafesa Charm · harga West Malaysia / Sabah
      </Text>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 900,
          bottom: 0,
          overflow: 'hidden',
          transform: `translateY(${(1 - enter) * 1100}px)`,
        }}
      >
        <Photo src="charm.jpg" time={time} since={T.serendah} focus="52% 50%" />
      </div>
    </AbsoluteFill>
  );
};

const THREE = [
  {name: 'PETAL POP', src: 'petalpop.jpg', at: T.petalPop, side: -1},
  {name: 'JOY CLUB', src: 'joyclub.jpg', at: T.joyClub, side: 1},
  {name: 'BAYU', src: 'bayu.jpg', at: T.bayu, side: -1},
];

const Three = () => {
  const time = useTime(T.petalPop);
  return (
    <AbsoluteFill style={{background: RED, overflow: 'hidden'}}>
      {THREE.map((panel, i) => {
        const x = interpolate(time, [panel.at, panel.at + 0.4], [panel.side * 1100, 0], {
          ...clamp,
          easing: Easing.out(Easing.exp),
        });
        return (
          <div
            key={panel.name}
            style={{
              position: 'absolute',
              left: 0,
              width: 1080,
              top: i * 643,
              height: 634,
              overflow: 'hidden',
              transform: `translateX(${x}px)`,
            }}
          >
            <Photo src={panel.src} time={time} since={panel.at} />
            <Name>{panel.name}</Name>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const GRID = ['rosella.jpg', 'anggun.jpg', 'tote.jpg', 'petalpop3.jpg', 'cendana.jpg', 'handsocks.jpg', 'majestica.jpg', 'srikandi.jpg'];
const GRID_FOCUS = ['100% 40%', '50% 40%', '40% 50%', '50% 40%', '50% 40%', '60% 50%', '18% 40%', '45% 40%'];

const Grid = () => {
  const time = useTime(T.collection);
  const all = usePop(time, T.semuaAda, 9);
  return (
    <AbsoluteFill style={{background: RED, overflow: 'hidden'}}>
      {GRID.map((src, i) => {
        const at = T.collection + i * 0.07;
        const row = Math.floor(i / 2);
        const pop = interpolate(time, [at, at + 0.3], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
        return (
          <div
            key={src}
            style={{
              position: 'absolute',
              left: (i % 2) * 545,
              width: 535,
              top: row * 400 + (row > 1 ? 330 : 0),
              height: 390,
              overflow: 'hidden',
              transform: `scale(${pop})`,
            }}
          >
            <Photo src={src} time={time} since={at} focus={GRID_FOCUS[i]} />
          </div>
        );
      })}
      {time < T.semuaAda ? (
        <Text size={92} top={860}>
          COLLECTION
          <br />
          FAVORITE AWAK
        </Text>
      ) : (
        <Text size={150} top={880} style={{transform: `scale(${all})`}}>
          SEMUA ADA!
        </Text>
      )}
    </AbsoluteFill>
  );
};

const HEART = 'M50 88 C20 62 6 46 6 28 C6 14 17 5 29 5 C38 5 46 10 50 18 C54 10 62 5 71 5 C83 5 94 14 94 28 C94 46 80 62 50 88 Z';
const WISH = [
  {src: 'rosella.jpg', focus: '100% 40%'},
  {src: 'anggun.jpg', focus: '50% 40%'},
  {src: 'cendana.jpg', focus: '50% 40%'},
];
const WISH_STEP = (T.sekarang - T.wishlist) / WISH.length;

const Wishlist = () => {
  const time = useTime(T.wishlist);
  const index = Math.min(WISH.length - 1, Math.floor((time - T.wishlist) / WISH_STEP));
  const at = T.wishlist + index * WISH_STEP;
  const card = usePop(time, at, 15);
  const heart = usePop(time, at + 0.22, 9);
  return (
    <AbsoluteFill style={{background: '#f6ece6', overflow: 'hidden'}}>
      <Text size={88} top={215} style={{color: RED}}>
        ADA DALAM
        <br />
        WISHLIST AWAK?
      </Text>
      <div
        style={{
          position: 'absolute',
          left: 90,
          width: 900,
          top: 500,
          height: 900,
          borderRadius: 48,
          overflow: 'hidden',
          boxShadow: '0 30px 80px rgba(74,0,16,0.28)',
          transform: `translateX(${(1 - card) * 1000}px) rotate(${(1 - card) * 10}deg)`,
        }}
      >
        <Photo src={WISH[index].src} time={time} since={at} focus={WISH[index].focus} />
      </div>
      <svg
        viewBox="0 0 100 94"
        style={{position: 'absolute', left: 760, top: 1270, width: 240, transform: `scale(${heart}) rotate(-8deg)`}}
      >
        <path d={HEART} fill={RED} stroke="white" strokeWidth={6} />
      </svg>
    </AbsoluteFill>
  );
};

const Now = () => {
  const time = useTime(T.sekarang);
  const one = usePop(time, T.sekarang, 11);
  const two = usePop(time, T.sekarang + 0.5, 11);
  return (
    <AbsoluteFill style={{background: RED, overflow: 'hidden'}}>
      <svg
        viewBox="0 0 100 94"
        style={{
          position: 'absolute',
          left: 40,
          top: 400,
          width: 1000,
          opacity: 0.2,
          transform: `scale(${one * (1 + 0.05 * Math.sin((time - T.sekarang) * 12))})`,
        }}
      >
        <path d={HEART} fill="white" />
      </svg>
      <Text size={152} top={690} style={{left: 0, right: 0, transform: `scale(${one})`}}>
        SEKARANG
      </Text>
      <Text size={152} top={860} style={{left: 0, right: 0, transform: `scale(${two})`}}>
        MASANYA!
      </Text>
    </AbsoluteFill>
  );
};

const DAYS = [24, 25, 26, 27];

const FourDays = () => {
  const time = useTime(T.empatHari);
  const four = usePop(time, T.empatHari, 10);
  const label = usePop(time, T.empatHari + 0.45, 13);
  const gone = interpolate(time, [T.dahTakAda, T.dahTakAda + 0.3], [0, 1], clamp);
  const ending = time >= T.lepasNi;
  return (
    <AbsoluteFill style={{background: ending ? DARK : RED, overflow: 'hidden'}}>
      {ending ? (
        <>
          <Text size={130} top={330}>
            LEPAS NI
          </Text>
          <Text size={130} top={490} style={{opacity: gone, transform: `scale(${1.35 - gone * 0.35})`}}>
            DAH TAK ADA
          </Text>
        </>
      ) : (
        <>
          <Text size={480} top={170} style={{lineHeight: 1, transform: `scale(${four})`}}>
            4
          </Text>
          <Text size={124} top={650} style={{left: 0, right: 0, transform: `translateY(${(1 - label) * 200}px)`, opacity: Math.min(1, label)}}>
            HARI SAHAJA!
          </Text>
        </>
      )}
      {DAYS.map((day, i) => {
        const pop = usePop(time, T.tarikh + i * 0.42, 11);
        const fall = Math.max(0, time - (T.lepasNi + 0.1 + i * 0.26));
        return (
          <div
            key={day}
            style={{
              position: 'absolute',
              left: 65 + i * 242,
              top: 900,
              width: 224,
              height: 264,
              borderRadius: 34,
              background: 'white',
              color: RED,
              fontFamily: 'Poppins',
              fontWeight: 800,
              fontSize: 118,
              lineHeight: '264px',
              textAlign: 'center',
              transform: `translateY(${fall * fall * 3400}px) rotate(${fall * (i % 2 ? 70 : -70)}deg) scale(${pop})`,
            }}
          >
            {day}
          </div>
        );
      })}
      {!ending && (
        <Text size={84} top={1225} style={{opacity: interpolate(time, [T.tarikh + 1.5, T.tarikh + 1.8], [0, 1], clamp)}}>
          DISEMBER 2026
        </Text>
      )}
    </AbsoluteFill>
  );
};

const Logo = () => {
  const time = useTime(T.logo);
  const show = interpolate(time, [T.logo + 0.1, T.logo + 0.7], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{background: RED, alignItems: 'center', justifyContent: 'center'}}>
      <Img src={staticFile('logo.png')} style={{width: 600, opacity: show, transform: `scale(${0.9 + show * 0.1})`}} />
    </AbsoluteFill>
  );
};

/** Red circle that grows over the outgoing scene; the next scene starts on the same red. */
const RedWipe = ({at, y}: {at: number; y: number}) => {
  const time = useTime(0);
  const grow = interpolate(time, [at - 0.28, at], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  if (grow === 0 || time >= at) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 540 - 1800,
        top: y - 1800,
        width: 3600,
        height: 3600,
        borderRadius: '50%',
        background: RED,
        transform: `scale(${grow})`,
      }}
    />
  );
};

export const YearEndSale = () => (
  <AbsoluteFill style={{background: RED}}>
    <Scene from={T.hook} to={T.serendah}>
      <Cover start={T.hook} line="DAH MULA!" lineAt={T.dahMula} />
    </Scene>
    <Scene from={T.serendah} to={T.petalPop}>
      <Price />
    </Scene>
    <Scene from={T.petalPop} to={T.collection}>
      <Three />
    </Scene>
    <Scene from={T.collection} to={T.wishlist}>
      <Grid />
    </Scene>
    <Scene from={T.wishlist} to={T.sekarang}>
      <Wishlist />
    </Scene>
    <Scene from={T.sekarang} to={T.empatHari}>
      <Now />
    </Scene>
    <Scene from={T.empatHari} to={T.saleLagi}>
      <FourDays />
    </Scene>
    <Scene from={T.saleLagi} to={T.logo}>
      <Cover start={T.saleLagi} line="DAPATKAN SEKARANG!" lineAt={T.dapatkan} />
    </Scene>
    <Scene from={T.logo} to={DURATION}>
      <Logo />
    </Scene>
    <RedWipe at={T.serendah} y={1380} />
    <RedWipe at={T.petalPop} y={500} />
    <RedWipe at={T.collection} y={960} />
    <RedWipe at={T.sekarang} y={1380} />
    <RedWipe at={T.logo} y={1380} />
    <Audio src={staticFile('vo.wav')} />
    <Audio src={staticFile('sfx.wav')} />
  </AbsoluteFill>
);

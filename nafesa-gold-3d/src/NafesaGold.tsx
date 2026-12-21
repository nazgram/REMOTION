import React, {useEffect, useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import shapes from './logoShapes.json';

// ---------- palette ----------
const BG_IN = '#66704a';
const BG_OUT = '#3a4127';
const GOLD = '#f3c86d';

type Poly = {outer: number[][]; holes: number[][][]};

const toShape = (p: Poly) => {
  const s = new THREE.Shape(p.outer.map(([x, y]) => new THREE.Vector2(x, y)));
  s.holes = p.holes.map((h) => new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  return s;
};

const extrude = (polys: Poly[], depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(polys.map(toShape), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.6,
    bevelSegments: 4,
    curveSegments: 4,
  });
  g.computeBoundingBox();
  const c = new THREE.Vector3();
  g.boundingBox!.getCenter(c);
  g.translate(-c.x, -c.y, -c.z);
  return {geo: g, center: c};
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

// Sets up the reflective studio environment (gives gold its sheen)
const Env: React.FC<{rotY: number}> = ({rotY}) => {
  const {gl, scene} = useThree();
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return t;
  }, [gl]);
  useEffect(() => {
    gl.localClippingEnabled = true;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.95;
    scene.environment = env;
  }, [gl, scene, env]);
  scene.environmentRotation.set(0.25, rotY, 0);
  return null;
};

// soft radial glow texture (fake bloom)
const makeGlowTex = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,230,170,1)');
  g.addColorStop(0.25, 'rgba(255,205,120,0.45)');
  g.addColorStop(1, 'rgba(255,190,90,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
};
// 4-point sparkle star
const makeStarTex = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  x.translate(128, 128);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, 40);
  g.addColorStop(0, 'rgba(255,255,240,1)');
  g.addColorStop(1, 'rgba(255,220,150,0)');
  x.fillStyle = g;
  x.fillRect(-128, -128, 256, 256);
  for (const r of [0, Math.PI / 2]) {
    x.save();
    x.rotate(r);
    const lg = x.createLinearGradient(-128, 0, 128, 0);
    lg.addColorStop(0, 'rgba(255,240,200,0)');
    lg.addColorStop(0.5, 'rgba(255,255,245,1)');
    lg.addColorStop(1, 'rgba(255,240,200,0)');
    x.fillStyle = lg;
    x.beginPath();
    x.moveTo(-128, 0);
    x.lineTo(0, -5);
    x.lineTo(128, 0);
    x.lineTo(0, 5);
    x.fill();
    x.restore();
  }
  return new THREE.CanvasTexture(c);
};

const Sparkle: React.FC<{t: number; at: number; pos: [number, number, number]; size: number}> = ({t, at, pos, size}) => {
  const tex = useMemo(makeStarTex, []);
  const k = interpolate(t, [at, at + 0.25, at + 0.7], [0, 1, 0], clamp);
  if (k <= 0) return null;
  return (
    <sprite position={pos} scale={[size * k, size * k, 1]} material-rotation={t * 1.5}>
      <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={k} />
    </sprite>
  );
};

// floating gold dust
const Dust: React.FC<{t: number; opacity: number}> = ({t, opacity}) => {
  const tex = useMemo(makeGlowTex, []);
  const pts = useMemo(() => {
    let s = 7;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return new Array(60).fill(0).map(() => ({x: (r() - 0.5) * 3, y: (r() - 0.5) * 5, z: (r() - 0.5) * 2 - 0.5, sp: 0.03 + r() * 0.06, ph: r() * 6, sz: 0.02 + r() * 0.04}));
  }, []);
  return (
    <group>
      {pts.map((p, i) => {
        const y = ((p.y + 2.5 + t * p.sp) % 5) - 2.5;
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + p.ph);
        return (
          <sprite key={i} position={[p.x + Math.sin(t * 0.5 + p.ph) * 0.05, y, p.z]} scale={[p.sz, p.sz, 1]}>
            <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={opacity * (0.3 + 0.7 * tw)} />
          </sprite>
        );
      })}
    </group>
  );
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (frame / fps) * 2; // 5s cut: old 10s timeline played at 2x

  const diamond = useMemo(() => extrude(shapes.diamond as Poly[], 0.12, 0.025), []);
  const letters = useMemo(() => (shapes.letters as Poly[][]).map((l) => extrude(l, 0.09, 0.018)), []);
  const glowTex = useMemo(makeGlowTex, []);

  // wipe plane for the diamond "draw-in": keeps x + y <= c
  const wipe = useMemo(() => new THREE.Plane(new THREE.Vector3(-Math.SQRT1_2, -Math.SQRT1_2, 0), 0), []);
  wipe.constant = interpolate(t, [0.15, 1.9], [-0.5, 0.55], {...clamp, easing: easeInOut});

  const goldD = useMemo(
    () => new THREE.MeshPhysicalMaterial({color: GOLD, metalness: 1, roughness: 0.24, clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 1.0, clippingPlanes: [wipe]}),
    [wipe],
  );
  const goldL = useMemo(() => new THREE.MeshPhysicalMaterial({color: GOLD, metalness: 1, roughness: 0.26, clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 1.0}), []);

  // ---- diamond motion ----
  const S = 0.5; // whole logo scale in world units
  const dFinal = diamond.center.clone().multiplyScalar(S); // final position in logo layout
  const intro = interpolate(t, [0.2, 2.6], [0, 1], {...clamp, easing: easeOut});
  const spinY = (1 - intro) * Math.PI * 1.5;
  const tiltX = (1 - intro) * 0.5;
  const rise = interpolate(t, [3.3, 4.3], [0, 1], {...clamp, easing: easeInOut});
  const dScale = interpolate(intro, [0, 1], [0.55, 1.25]) * interpolate(rise, [0, 1], [1, 1]) * interpolate(rise, [0, 1], [1, 1 / 1.25]);
  const dPos: [number, number, number] = [dFinal.x * rise, interpolate(rise, [0, 1], [0.05, dFinal.y]), 0];
  // gentle idle float after letters land
  const idle = interpolate(t, [6.8, 7.6], [0, 1], clamp);
  const wobY = Math.sin((t - 6.8) * 1.1) * 0.22 * idle;

  // ---- glow behind diamond (the ref's glow pulse ~3.2s) ----
  const glowK = interpolate(t, [2.4, 3.0, 3.7], [0, 1, 0.25], clamp) + interpolate(t, [7.2, 8.0], [0, 0.35], clamp);

  // env rotation = moving reflections / light sweep
  const envRot = 0.9 + t * 0.12 + interpolate(t, [7.4, 9.4], [0, 1.1], {...clamp, easing: easeInOut});
  // leading spark that 'draws' the diamond along the wipe edge
  const lead = wipe.constant * Math.SQRT2 * 0.5;
  const leadK = interpolate(t, [0.15, 0.4, 1.7, 2.0], [0, 1, 1, 0], clamp);

  return (
    <>
      <Env rotY={envRot} />
      <ambientLight intensity={0.15} />
      <directionalLight
        position={[1.0, 1.6, 5]}
        intensity={1.6}
        color="#fff1d6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-2}
        shadow-camera-right={2}
        shadow-camera-top={2}
        shadow-camera-bottom={-2}
        shadow-radius={10}
        shadow-blurSamples={16}
        shadow-bias={-0.0005}
      />
      {/* soft cast shadow on the backdrop */}
      <mesh position={[0, 0, -0.35]} receiveShadow>
        <planeGeometry args={[8, 12]} />
        <shadowMaterial transparent opacity={0.32} color="#1a1f0c" />
      </mesh>
      <directionalLight position={[-3, -1, 2]} intensity={0.5} color="#ffd8a0" />

      <Dust t={t} opacity={interpolate(t, [0.5, 2.5], [0, 0.7], clamp)} />

      <sprite position={[dPos[0], dPos[1], -0.3]} scale={[2.2 * glowK + 0.001, 2.2 * glowK + 0.001, 1]}>
        <spriteMaterial map={glowTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.55 * Math.min(1, glowK)} />
      </sprite>

      <group position={dPos} rotation={[tiltX, spinY + wobY, 0]} scale={S * dScale}>
        <mesh geometry={diamond.geo} material={goldD} castShadow />
      </group>

      {letters.map((L, i) => {
        const st = 4.0 + i * 0.3;
        const k = interpolate(t, [st, st + 0.9], [0, 1], {...clamp, easing: easeOut});
        if (k <= 0) return null;
        const p = L.center.clone().multiplyScalar(S);
        const shimmerY = Math.sin((t - 6.8) * 1.1 - i * 0.35) * 0.12 * idle;
        return (
          <group key={i} position={[p.x, p.y - (1 - k) * 0.35, (1 - k) * 0.6]} rotation={[(1 - k) * -Math.PI * 0.55, (1 - k) * 0.6 + shimmerY, 0]} scale={S * (0.5 + 0.5 * k)}>
            <mesh geometry={L.geo} material={goldL} castShadow />
          </group>
        );
      })}

      {leadK > 0 ? (
        <sprite position={[lead, lead + 0.05, 0.3]} scale={[0.5 * leadK, 0.5 * leadK, 1]}>
          <spriteMaterial map={glowTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.9 * leadK} />
        </sprite>
      ) : null}
      <Sparkle t={t} at={2.75} pos={[0.24, 0.32, 0.4]} size={0.55} />
      <Sparkle t={t} at={7.0} pos={[0.63, -0.42, 0.3]} size={0.45} />
      <Sparkle t={t} at={8.4} pos={[-0.18, 0.62, 0.4]} size={0.4} />
    </>
  );
};

export const NafesaGold: React.FC = () => {
  const {width, height} = useVideoConfig();
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [148, 150], [1, 1], clamp);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, ${BG_IN} 0%, ${BG_OUT} 75%)`}}>
      <AbsoluteFill style={{opacity: fadeOut}}>
        <ThreeCanvas shadows="variance" width={width} height={height} camera={{fov: 30, position: [0, 0, 8], near: 0.1, far: 50}} gl={{antialias: true}}>
          <Scene />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

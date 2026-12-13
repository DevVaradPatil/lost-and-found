"use client";

import { Canvas, useFrame, useLoader, useThree, type RootState } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";

type Props = {
  homeHref?: string;
  text?: string;
  /** Any three.js typeface JSON. Host it yourself if you'd rather not use the CDN. */
  fontUrl?: string;
  title?: string;
  message?: string;
};

type Input = { holding: boolean; charge: number };

const SHARDS = 160;
const GLASS = {
  color: "#ffffff",
  roughness: 0.04,
  transmission: 1,
  thickness: 1.4,
  ior: 1.45,
  dispersion: 6,
  clearcoat: 1,
  clearcoatRoughness: 0.05,
  attenuationColor: "#ffe6dc",
  attenuationDistance: 4,
  emissive: "#ff5a1f",
  emissiveIntensity: 0,
} as const;

// Scratch objects, reused every frame.
const dummy = new THREE.Object3D();
const turn = new THREE.Quaternion();
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function NotFound({
  homeHref = "/",
  text = "404",
  fontUrl = "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r187/examples/fonts/helvetiker_bold.typeface.json",
  title = "Page not found",
  message = "This page broke into pieces. You might as well break the rest.",
}: Props) {
  const inputRef = useRef<Input>({ holding: false, charge: 0 });
  const hintRef = useRef<HTMLSpanElement>(null);
  const flashEl = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onUI = (e: Event) => (e.target as Element).closest?.("a, button, input");
    const release = () => (inputRef.current.holding = false);
    const down = (e: KeyboardEvent) => {
      if (e.code === "Space" && !onUI(e)) { e.preventDefault(); inputRef.current.holding = true; }
    };
    const up = (e: KeyboardEvent) => { if (e.code === "Space") release(); };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  function flash(strength: number) {
    if (!reducedMotion()) flashEl.current?.animate([{ opacity: strength }, { opacity: 0 }], { duration: 700, easing: "cubic-bezier(.2,.7,.2,1)" });
  }

  return (
    <div
      className="nf-glass"
      onPointerDown={(e) => { if (!(e.target as Element).closest("a, button, input")) inputRef.current.holding = true; }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <style>{css}</style>
      <Canvas className="nf-canvas" camera={{ fov: 32, position: [0, 0, 10] }} dpr={[1, 2]} aria-hidden="true" onCreated={addEnvironment}>
        <color attach="background" args={["#e9e6e1"]} />
        <Backdrop />
        <Suspense fallback={null}>
          <Glass text={text} fontUrl={fontUrl} inputRef={inputRef} hintRef={hintRef} onFlash={flash} />
        </Suspense>
      </Canvas>
      <div className="nf-flash" ref={flashEl} aria-hidden="true" />
      <main>
        <h1>{title}</h1>
        <p>{message}</p>
        <div className="nf-row">
          <a className="nf-home" href={homeHref}>Back to home <span aria-hidden="true">→</span></a>
          <span className="nf-hint" ref={hintRef} aria-hidden="true">
            <span>Hold anywhere or <kbd>Space</kbd> to shatter</span>
          </span>
        </div>
      </main>
    </div>
  );
}

// Soft studio reflections, without downloading an HDR.
function addEnvironment({ gl, scene }: RootState) {
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
}

/** Rows of "PAGE NOT FOUND" behind the glass for it to bend. */
function Backdrop() {
  const texture = useMemo(() => typeTexture(), []);
  const reduced = useMemo(() => reducedMotion(), []);
  const material = useRef<THREE.MeshBasicMaterial>(null!);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame(({ clock }) => { if (!reduced) material.current.map!.offset.x = (clock.elapsedTime * 0.012) % 1; });
  return (
    <mesh position-z={-4}>
      <planeGeometry args={[40, 8.6]} />
      <meshBasicMaterial ref={material} map={texture} toneMapped={false} />
    </mesh>
  );
}

function Glass({ text, fontUrl, inputRef, hintRef, onFlash }: {
  text: string;
  fontUrl: string;
  inputRef: RefObject<Input>;
  hintRef: RefObject<HTMLSpanElement | null>;
  onFlash: (strength: number) => void;
}) {
  const font = useLoader(FontLoader, fontUrl);
  const reduced = useMemo(() => reducedMotion(), []);
  const viewport = useThree((s) => s.viewport);
  const rig = useRef<THREE.Group>(null!);
  const letters = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>>(null!);
  const pieces = useRef<THREE.InstancedMesh>(null!);
  const simRef = useRef<Sim | null>(null);

  const geometry = useMemo(() => {
    const g = new TextGeometry(text, {
      font,
      size: 1.5,
      depth: 0.55,
      curveSegments: 8,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.045,
      bevelSegments: 5,
    });
    g.center();
    g.computeBoundingBox();
    return g;
  }, [font, text]);


  useEffect(() => () => geometry.dispose(), [geometry]);

  const box = geometry.boundingBox!;
  const narrow = viewport.aspect < 1;
  const scale = Math.min(1.3, (viewport.width * (narrow ? 0.82 : 0.62)) / (box.max.x - box.min.x));
  const baseY = narrow ? 0.7 : 0.3;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const t = state.clock.elapsedTime;
    const io = inputRef.current;
    if (simRef.current?.geometry !== geometry) simRef.current = createSim(geometry);
    const sim = simRef.current;

    if (!reduced) {
      rig.current.rotation.y += (state.pointer.x * 0.35 - rig.current.rotation.y) * 0.06;
      rig.current.rotation.x += (-state.pointer.y * 0.25 - rig.current.rotation.x) * 0.06;
      rig.current.position.y = baseY + Math.sin(t * 0.9) * 0.06;
    }

    if (sim.state === "idle") {
      io.charge = io.holding ? Math.min(1, io.charge + dt / 1.1) : Math.max(0, io.charge - dt * 2.5);
      const shake = io.charge * io.charge * 0.05;
      letters.current.position.set((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake, 0);
      letters.current.scale.setScalar(1 + io.charge * 0.05);
      letters.current.material.emissiveIntensity = io.charge * 0.5;
      if (io.charge >= 1) {
        sim.state = "shattered";
        sim.since = t;
        letters.current.visible = false;
        pieces.current.visible = true;
        for (const s of sim.shards) {
          s.pos.copy(s.home);
          s.rot.copy(s.homeRot);
          s.vel.copy(s.home).setZ(s.home.z + 0.4).normalize().multiplyScalar(3 + Math.random() * 5);
          s.vel.x += (Math.random() - 0.5) * 2;
          s.vel.y += (Math.random() - 0.5) * 2;
          s.vel.z += 1 + Math.random() * 3;
          s.spin = 4 + Math.random() * 10;
        }
        onFlash(0.85);
      }
    } else if (sim.state === "shattered") {
      const drag = Math.exp(-1.8 * dt);
      for (const s of sim.shards) {
        s.vel.multiplyScalar(drag);
        s.pos.addScaledVector(s.vel, dt);
        s.spin *= drag;
        s.rot.multiply(turn.setFromAxisAngle(s.axis, s.spin * dt));
      }
      if (!io.holding && t - sim.since > 1.2) {
        sim.state = "returning";
        sim.since = t;
        for (const s of sim.shards) { s.from.copy(s.pos); s.fromRot.copy(s.rot); }
      }
    } else {
      const k = Math.min(1, (t - sim.since) / 0.9), e = ease(k);
      for (const s of sim.shards) {
        s.pos.lerpVectors(s.from, s.home, e);
        s.rot.slerpQuaternions(s.fromRot, s.homeRot, e);
      }
      if (k >= 1) {
        sim.state = "idle";
        io.charge = 0;
        letters.current.visible = true;
        pieces.current.visible = false;
        onFlash(0.35);
      }
    }

    if (sim.state !== "idle") {
      sim.shards.forEach((s, i) => {
        dummy.position.copy(s.pos);
        dummy.quaternion.copy(s.rot);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        pieces.current.setMatrixAt(i, dummy.matrix);
      });
      pieces.current.instanceMatrix.needsUpdate = true;
    }
    hintRef.current?.style.setProperty("--charge", io.charge.toFixed(3));
  });

  return (
    <group ref={rig} scale={scale} position-y={baseY}>
      <mesh ref={letters} geometry={geometry}>
        <meshPhysicalMaterial {...GLASS} />
      </mesh>
      <instancedMesh ref={pieces} args={[undefined, undefined, SHARDS]} visible={false}>
        <tetrahedronGeometry args={[0.17]} />
        <meshPhysicalMaterial {...GLASS} />
      </instancedMesh>
    </group>
  );
}

type Sim = ReturnType<typeof createSim>;

// Shards start on the surface of the letters.
function createSim(geometry: THREE.BufferGeometry) {
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geometry)).build();
  const shards = Array.from({ length: SHARDS }, (_, i) => {
    const home = new THREE.Vector3();
    sampler.sample(home);
    return {
      home,
      homeRot: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)),
      pos: home.clone(),
      rot: new THREE.Quaternion(),
      vel: new THREE.Vector3(),
      from: new THREE.Vector3(),
      fromRot: new THREE.Quaternion(),
      axis: new THREE.Vector3().randomDirection(),
      spin: 0,
      scale: 0.55 + (i % 7) * 0.12,
    };
  });
  return { geometry, shards, state: "idle" as "idle" | "shattered" | "returning", since: 0 };
}

// Rows of "PAGE NOT FOUND", drawn so they tile seamlessly left to right.
function typeTexture() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#e9e6e1";
  g.fillRect(0, 0, c.width, c.height);
  const label = "PAGE NOT FOUND • ";
  g.font = '900 100px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const size = (100 * (c.width / 3)) / g.measureText(label).width; // exactly three labels per row
  g.font = `900 ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  g.textBaseline = "middle";
  const colors = ["#dcd7d0", "#dcd7d0", "#dcd7d0", "#dcd7d0", "#1a1714", "#ff5a1f", "#dcd7d0", "#dcd7d0", "#dcd7d0", "#dcd7d0"];
  colors.forEach((color, row) => {
    g.fillStyle = color;
    const y = (row + 0.5) * (c.height / colors.length);
    const shift = (row % 2) * (c.width / 6);
    for (let x = -c.width / 3 + shift; x < c.width; x += c.width / 3) g.fillText(label, x, y);
  });
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = 40 / 17.2;
  texture.anisotropy = 4;
  return texture;
}

const css = `
.nf-glass {
  position: relative;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  background: #e9e6e1;
  color: #141210;
  font: 400 1rem/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}
.nf-glass .nf-canvas { position: absolute !important; inset: 0; }
.nf-glass .nf-flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; }
.nf-glass main {
  position: absolute;
  left: 50%;
  bottom: clamp(1.5rem, 7vh, 4rem);
  width: min(34rem, calc(100% - 2.5rem));
  transform: translateX(-50%);
  text-align: center;
  pointer-events: none;
}
.nf-glass h1 { margin: 0; font-size: 1.25rem; font-weight: 650; letter-spacing: -.01em; }
.nf-glass p { margin: .35rem 0 1.25rem; color: #6d6760; font-size: .9375rem; }
.nf-glass .nf-row { display: flex; flex-wrap: wrap; justify-content: center; gap: .5rem; }
.nf-glass .nf-home, .nf-glass .nf-hint {
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  height: 2.75rem;
  padding: 0 1.25rem;
  border-radius: 999px;
  font-size: .9375rem;
  font-weight: 500;
}
.nf-glass .nf-home {
  pointer-events: auto;
  background: #141210;
  color: #f4f1ec;
  text-decoration: none;
  transition: transform .15s, background-color .15s;
}
.nf-glass .nf-home:hover { background: #2a2622; }
.nf-glass .nf-home:active { transform: scale(.97); }
.nf-glass .nf-home:focus-visible { outline: 2px solid #ff5a1f; outline-offset: 3px; }
.nf-glass .nf-hint {
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(20, 18, 16, .16);
  color: #4a4540;
  font-size: .875rem;
}
.nf-glass .nf-hint::before {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(255, 90, 31, .22);
  transform: scaleX(var(--charge, 0));
  transform-origin: left;
}
.nf-glass .nf-hint span { position: relative; }
.nf-glass kbd {
  font: inherit;
  font-size: .75rem;
  padding: 0 .35rem;
  border: 1px solid rgba(20, 18, 16, .22);
  border-radius: .3rem;
}
`;

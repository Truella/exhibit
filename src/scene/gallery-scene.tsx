"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace, Vector3 } from "three";
import { drawArtwork, gallery, type GallerySettings } from "../templates/gallery";

function Camera({ stop, reduced }: { stop: number; reduced: boolean }) {
  const eye = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(0, 1.8, -3.8), []);
  const aim = useMemo(() => new Vector3(), []);
  useFrame(({ camera }, delta) => {
    const x = gallery.slots[stop] ?? 0;
    eye.set(x, stop < 0 ? 2.15 : 1.85, stop < 0 ? 6.2 : -0.55);
    aim.set(x, 1.85, -3.85);
    const step = reduced ? 1 : 1 - Math.exp(-5 * Math.min(delta, 0.05));
    camera.position.lerp(eye, step);
    target.lerp(aim, step);
    camera.lookAt(target);
  });
  return null;
}

function Painting({ index, finish, select }: { index: number; finish: string; select: () => void }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    drawArtwork(canvas, index);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, [index]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group position={[gallery.slots[index], 1.85, gallery.wallZ]} onClick={(event) => { event.stopPropagation(); select(); }}>
      <mesh castShadow>
        <boxGeometry args={[2.28, 1.8, 0.12]} />
        <meshStandardMaterial color={finish === "black" ? "#231e1b" : "#563324"} roughness={0.58} />
      </mesh>
      <mesh position={[0, 0, 0.065]}>
        <planeGeometry args={[2.14, 1.66]} />
        <meshStandardMaterial color="#eee1c8" />
      </mesh>
      <mesh position={[0, 0, 0.069]}>
        <planeGeometry args={[1.94, 1.455]} />
        <meshStandardMaterial map={texture} roughness={0.95} />
      </mesh>
    </group>
  );
}

export default function GalleryScene({ settings, stop, reduced, select }: {
  settings: GallerySettings; stop: number; reduced: boolean; select: (index: number) => void;
}) {
  const tint = settings.warmth === "warm" ? "#ffddb3" : "#f1f5ff";
  return (
    <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 2.15, 6.2], fov: 56, near: 0.1, far: 35 }}
      fallback={<p className="p-5">3D is unavailable. Use the artwork list below.</p>}>
      <Camera stop={stop} reduced={reduced} />
      <color attach="background" args={["#b6a898"]} />
      <ambientLight intensity={0.7} />
      <hemisphereLight args={["#fff0df", "#8d7865", 1.05]} />
      <mesh receiveShadow position={[0, 1.9, -4]}>
        <boxGeometry args={[12, 3.8, 0.2]} />
        <meshStandardMaterial color={settings.wall} />
      </mesh>
      {[-6, 6].map((x) => <mesh key={x} receiveShadow position={[x, 1.9, 1.5]}>
        <boxGeometry args={[0.2, 3.8, 11]} />
        <meshStandardMaterial color={settings.wall} />
      </mesh>)}
      <mesh receiveShadow position={[0, -0.08, 1.5]}>
        <boxGeometry args={[12, 0.16, 11]} />
        <meshStandardMaterial color={settings.floor === "stone" ? "#aaa49b" : "#956d4c"} roughness={0.84} />
      </mesh>
      {settings.floor === "oak" && Array.from({ length: 23 }, (_, i) => (
        <mesh key={i} receiveShadow position={[-5.72 + i * 0.52, 0.005, 1.5]}>
          <boxGeometry args={[0.508, 0.01, 11]} />
          <meshStandardMaterial color={["#997250", "#a37a56", "#a9805b", "#946e50"][i % 4]} roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 3.85, 1.5]}>
        <boxGeometry args={[12, 0.1, 11]} />
        <meshStandardMaterial color="#efe6d7" />
      </mesh>
      <mesh position={[0, 3.57, -2.65]}>
        <boxGeometry args={[8.2, 0.05, 0.08]} />
        <meshStandardMaterial color="#332a24" />
      </mesh>
      {gallery.slots.map((x, index) => (
        <group key={x}>
          <mesh position={[x, 3.44, -2.65]} rotation={[0.38, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.13, 0.24, 16]} />
            <meshStandardMaterial color="#312924" />
          </mesh>
          <pointLight position={[x, 3.27, -2.64]} intensity={settings.intensity} distance={5} color={tint} />
          <Painting index={index} finish={settings.finish} select={() => select(index)} />
        </group>
      ))}
      <directionalLight castShadow position={[-2, 3.5, 1]} intensity={0.9}
        shadow-mapSize={[1024, 1024]} shadow-bias={-0.0003} />
      <mesh castShadow receiveShadow position={[0, 0.47, -1.85]}>
        <boxGeometry args={[2.1, 0.14, 0.56]} />
        <meshStandardMaterial color="#553323" />
      </mesh>
      {[-0.85, 0.85].map((x) => <mesh key={x} castShadow position={[x, 0.22, -1.85]}>
        <boxGeometry args={[0.12, 0.46, 0.44]} />
        <meshStandardMaterial color="#312923" />
      </mesh>)}
    </Canvas>
  );
}

"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef, useEffect } from "react";
import type { Group } from "three";
import { usePhotoTexture } from "../scene/framed-image";
import type { Vec3 } from "../domain/exhibition";

export function Box({ position, size, color }: { position: Vec3; size: Vec3; color: string }) {
  return <mesh position={position} castShadow receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={0.76} />
  </mesh>;
}

export function Sleeve({ position, hue, accent, coverId, open, reduced, select }: {
  position: Vec3; hue: string; accent: string; coverId?: string; open: boolean; reduced: boolean; select: () => void;
}) {
  const disc = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => { invalidate(); }, [invalidate, open, reduced]);
  useFrame((_, delta) => {
    if (!disc.current) return;
    const target = open ? 0.38 : 0;
    disc.current.position.x += (target - disc.current.position.x) * (reduced ? 1 : 1 - Math.exp(-10 * Math.min(delta, 0.05)));
    if (Math.abs(target - disc.current.position.x) > 0.001) invalidate();
  });
  return <group position={position} onClick={(event) => { event.stopPropagation(); select(); }}>
    <group ref={disc} position={[0, 0, -0.06]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.03, 40]} />
        <meshStandardMaterial color="#171416" />
      </mesh>
    </group>
    <Box position={[0, 0, 0]} size={[0.9, 0.9, 0.05]} color={hue} />
    {coverId ? <SleeveArtwork id={coverId} /> : <mesh position={[0.03, 0.04, 0.031]}>
      <ringGeometry args={[0.18, 0.31, 36]} />
      <meshStandardMaterial color={accent} />
    </mesh>}
    <Box position={[0, -0.32, 0.033]} size={[0.65, 0.04, 0.01]} color="#ead8ae" />
  </group>;
}

function SleeveArtwork({ id }: { id: string }) {
  const texture = usePhotoTexture(id);
  if (!texture) return null;
  const image = texture.image;
  const aspect = image instanceof HTMLImageElement ? image.width / image.height : 1;
  const width = Math.min(0.79, 0.65 * aspect);
  return <mesh position={[0, 0.05, 0.031]}>
    <planeGeometry args={[width, width / aspect]} />
    <meshStandardMaterial map={texture} />
  </mesh>;
}

export function Turntable({ position, hue, loaded, spinning }: {
  position: Vec3; hue: string; loaded: boolean; spinning: boolean;
}) {
  const record = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => { if (spinning) invalidate(); }, [invalidate, spinning]);
  useFrame((_, delta) => {
    if (spinning && record.current) {
      record.current.rotation.y += Math.min(delta, 0.1) * 3.49;
      invalidate();
    }
  });
  return <group position={position}>
    <Box position={[0, 0, 0]} size={[1.7, 0.2, 1.14]} color="#5a3021" />
    <mesh position={[-0.2, 0.13, 0]}>
      <cylinderGeometry args={[0.49, 0.49, 0.08, 48]} />
      <meshStandardMaterial color="#494146" metalness={0.45} roughness={0.48} />
    </mesh>
    {loaded && <group ref={record} position={[-0.2, 0.19, 0]}>
      <mesh><cylinderGeometry args={[0.46, 0.46, 0.025, 48]} /><meshStandardMaterial color="#141317" /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.14, 0.14, 0.012, 24]} /><meshStandardMaterial color={hue} /></mesh>
      <Box position={[0.08, 0.034, 0]} size={[0.08, 0.008, 0.018]} color="#ead8ae" />
    </group>}
    <group position={[0.61, 0.2, -0.34]} rotation={[0, loaded ? -0.46 : 0, 0]}>
      <Box position={[0, 0, 0.3]} size={[0.05, 0.05, 0.61]} color="#c4a779" />
      <Box position={[0, 0, 0.61]} size={[0.085, 0.07, 0.13]} color="#272026" />
    </group>
  </group>;
}

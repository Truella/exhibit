"use client";

import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { useEffect, useMemo } from "react";
import type { Vec3 } from "../domain/exhibition";

export function Block({ at, size, color, radius = 0.02 }: { at: Vec3; size: Vec3; color: string; radius?: number }) {
  const [width, height, depth] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(width, height, depth, 2, radius), [width, height, depth, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh position={at} geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={0.85} />
  </mesh>;
}

export function Album() {
  return <group rotation={[0, -0.16, 0]}>
    <Block at={[0, 0, 0]} size={[0.88, 0.11, 0.62]} color="#492424" />
    <Block at={[0.03, 0, 0]} size={[0.81, 0.07, 0.63]} color="#efd5a0" />
    <Block at={[0, 0.065, 0]} size={[0.88, 0.04, 0.65]} color="#763636" radius={0.01} />
    <Block at={[0, 0.09, 0]} size={[0.38, 0.01, 0.19]} color="#dfb17f" radius={0.004} />
  </group>;
}

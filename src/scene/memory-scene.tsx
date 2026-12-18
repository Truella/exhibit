"use client";

import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { useEffect, useState, useMemo } from "react";
import { SRGBColorSpace, TextureLoader, type Texture } from "three";
import { templates, type Vec3 } from "../domain/exhibition";
import { memoryRoom, photographs } from "../templates/memory-room";
import { SceneStage } from "./scene-stage";
import { FramedImage } from "./framed-image";

function Block({ at, size, color, radius = 0.02 }: { at: Vec3; size: Vec3; color: string; radius?: number }) {
  const [width, height, depth] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(width, height, depth, 2, radius), [width, height, depth, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh position={at} geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={0.85} />
  </mesh>;
}

function Photograph({ id, select }: { id: string; select: () => void }) {
  const [texture, setTexture] = useState<Texture>();
  useEffect(() => {
    let active = true;
    const map = new TextureLoader().load("/assets/memory/" + id + ".jpg", (image) => {
      image.colorSpace = SRGBColorSpace;
      if (active) setTexture(image);
    });
    return () => { active = false; map.dispose(); };
  }, [id]);
  return texture ? <FramedImage position={[0, 0, 0]} finish="walnut" select={select}
    texture={texture} aspect={texture.image instanceof HTMLImageElement ? texture.image.width / texture.image.height : 1} /> :
    <Block at={[0, 0, 0]} size={[2.2, 1.8, 0.08]} color="#dbcab4" />;
}

const walnut = "#70422e";
const linen = "#dfb17f";
const slots = templates["memory-room"].slots;

export default function MemoryScene({ stop, reduced, select }: {
  stop: string | null; reduced: boolean; select: (id: string, page?: number) => void;
}) {
  return <SceneStage config={memoryRoom} stop={stop} reduced={reduced}>
    <color attach="background" args={["#704431"]} />
    <hemisphereLight args={["#fff0d7", "#a26a52", 1.55]} />
    <directionalLight position={[-3, 5, 4]} intensity={1.7} color="#ffebc4" castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[2.05, 1.88, -2.08]} color="#ffb25f" intensity={6} distance={4} />
    <Block at={[0, 2, -3.1]} size={[9, 4, 0.2]} color={memoryRoom.settings.wall} />
    <Block at={[0, -0.1, 1]} size={[9, 0.2, 9]} color="#916342" />
    <Block at={[0, 0.07, -2.94]} size={[9, 0.14, 0.1]} color={walnut} />
    {[-4, 4].map((x) => <Block key={x} at={[x, 2, 1]} size={[0.2, 4, 8]} color="#986147" />)}
    <Block at={[0, 0.02, -0.6]} size={[5.6, 0.04, 3.6]} color="#7f3934" radius={0.01} />
    <Block at={[0, 0.045, -0.6]} size={[5.26, 0.012, 3.26]} color="#d69b63" radius={0.004} />
    <Block at={[0, 0.055, -0.6]} size={[5.17, 0.01, 3.17]} color="#813f3a" radius={0.004} />
    <group position={[-0.45, 0, -1.98]}>
      {[-1.32, 1.32].map((x) => <Block key={x} at={[x, 0.22, 0]} size={[0.16, 0.4, 0.7]} color={walnut} />)}
      <Block at={[0, 0.42, 0]} size={[3.23, 0.44, 1.12]} color="#35544b" radius={0.13} />
      {[-1, 0, 1].map((x) => <group key={x}>
        <Block at={[x, 0.7, 0.09]} size={[0.99, 0.24, 0.93]} color="#5c7968" radius={0.11} />
        <Block at={[x, 1.01, -0.41]} size={[1, 0.93, 0.37]} color="#526b5a" radius={0.16} />
      </group>)}
      {[-1, 1].map((side) => <group key={side}>
        <Block at={[side * 1.6, 0.69, 0]} size={[0.34, 0.79, 1.11]} color="#405d51" radius={0.16} />
        <group position={[side * 1.08, 1.06, 0]} rotation={[-0.23, 0, side * -0.21]}>
          <Block at={[0, 0, 0]} size={[0.62, 0.57, 0.22]} color={side === 1 ? linen : "#bb643b"} radius={0.09} />
        </group>
      </group>)}
    </group>
    {[-1, 1].map((side) => <group key={side} position={[-0.45 + side * 1.31, 2.2, -2.91]}
      scale={0.42} onClick={() => select("album", side < 0 ? 1 : 2)}>
      <Photograph id={photographs[side < 0 ? 1 : 2].id} select={() => select("album", side < 0 ? 1 : 2)} />
    </group>)}
    {[-2.72, 1.98].map((x) => <group key={x} position={[x, 0, -1.96]}>
      <Block at={[0, 0.74, 0]} size={[0.92, 0.11, 0.82]} color={walnut} />
      {[-0.35, 0.35].map((leg) => <Block key={leg} at={[leg, 0.36, 0]} size={[0.09, 0.69, 0.58]} color={walnut} />)}
      <mesh position={[0.1, 1.21, -0.1]}><cylinderGeometry args={[0.04, 0.14, 0.85]} /><meshStandardMaterial color="#87653c" /></mesh>
      <mesh position={[0.1, 1.69, -0.1]}><cylinderGeometry args={[0.26, 0.4, 0.48, 32]} /><meshStandardMaterial color="#ffdf9e" emissive="#a16a35" /></mesh>
    </group>)}
    <Block at={[-0.35, 0.43, -0.25]} size={[2.35, 0.13, 1.04]} color={walnut} radius={0.06} />
    {[-1.22, 0.52].map((x) => <Block key={x} at={[x, 0.23, -0.25]} size={[0.12, 0.39, 0.72]} color="#492c21" />)}
    {memoryRoom.items.map(({ id, slot, content }) => <group key={id} position={slots[slot].position}
      onClick={(event) => { event.stopPropagation(); select(id); }}>
      {content.type === "frame" && "photo" in content && <group scale={0.58}>
        <Photograph id={content.photo.id} select={() => select(id)} />
      </group>}
      {content.type === "photo-album" && <group rotation={[0, -0.16, 0]}>
        <Block at={[0, 0, 0]} size={[0.88, 0.11, 0.62]} color="#492424" />
        <Block at={[0.03, 0, 0]} size={[0.81, 0.07, 0.63]} color="#efd5a0" />
        <Block at={[0, 0.065, 0]} size={[0.88, 0.04, 0.65]} color="#763636" radius={0.01} />
        <Block at={[0, 0.09, 0]} size={[0.38, 0.01, 0.19]} color={linen} radius={0.004} />
      </group>}
      {content.type === "plaque" && <group rotation={[-0.22, 0, 0]}>
        <Block at={[0, 0, 0]} size={[0.45, 0.29, 0.07]} color={linen} />
        {[0.05, 0, -0.05].map((y) => <Block key={y} at={[0, y, 0.04]} size={[0.29, 0.013, 0.01]} color={walnut} radius={0.003} />)}
      </group>}
    </group>)}
  </SceneStage>;
}

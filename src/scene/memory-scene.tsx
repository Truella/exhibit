"use client";

import { Block } from "../assets/album";
import { meshes } from "../assets/meshes";
import { presets, templates, type Exhibition } from "../domain/exhibition";
import { SceneStage } from "./scene-stage";
import { Photograph } from "./framed-image";

const Album = meshes["photo-album"];
const walnut = "#70422e";
const linen = "#dfb17f";
const slots = templates["memory-room"].slots;

export default function MemoryScene({ config, stop, reduced, select }: {
  config: Exhibition; stop: string | null; reduced: boolean; select: (id: string, page?: number) => void;
}) {
  const album = config.items.find((item) => item.content.type === "photo-album");
  const pages = album?.content.type === "photo-album" ? album.content.pages : [];
  return <SceneStage config={config} stop={stop} reduced={reduced}>
    <color attach="background" args={["#704431"]} />
    <hemisphereLight args={["#fff0d7", "#a26a52", 1.55]} />
    <directionalLight position={[-3, 5, 4]} intensity={1.7} color="#ffebc4" castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[2.05, 1.88, -2.08]} color={presets.warmth[config.settings.warmth]} intensity={config.settings.intensity / 4} distance={4} />
    <Block at={[0, 2, -3.1]} size={[9, 4, 0.2]} color={config.settings.wall} />
    <Block at={[0, -0.1, 1]} size={[9, 0.2, 9]} color={presets.floor[config.settings.floor]} />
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
    {album && pages.slice(1, 3).map((page, index) => {
      const open = () => select(album.id, index + 1);
      return <group key={index} position={[-0.45 + (index ? 1.31 : -1.31), 2.2, -2.91]}
        scale={0.42} onClick={open}>
        <Photograph id={page.id} select={open} />
      </group>;
    })}
    {[-2.72, 1.98].map((x) => <group key={x} position={[x, 0, -1.96]}>
      <Block at={[0, 0.74, 0]} size={[0.92, 0.11, 0.82]} color={walnut} />
      {[-0.35, 0.35].map((leg) => <Block key={leg} at={[leg, 0.36, 0]} size={[0.09, 0.69, 0.58]} color={walnut} />)}
      <mesh position={[0.1, 1.21, -0.1]}><cylinderGeometry args={[0.04, 0.14, 0.85]} /><meshStandardMaterial color="#87653c" /></mesh>
      <mesh position={[0.1, 1.69, -0.1]}><cylinderGeometry args={[0.26, 0.4, 0.48, 32]} /><meshStandardMaterial color="#ffdf9e" emissive="#a16a35" /></mesh>
    </group>)}
    <Block at={[-0.35, 0.43, -0.25]} size={[2.35, 0.13, 1.04]} color={walnut} radius={0.06} />
    {[-1.22, 0.52].map((x) => <Block key={x} at={[x, 0.23, -0.25]} size={[0.12, 0.39, 0.72]} color="#492c21" />)}
    {config.items.map(({ id, slot, content, scale }) => <group key={id} position={slots[slot].position}
      onClick={(event) => { event.stopPropagation(); select(id); }}>
      {content.type === "frame" && "photo" in content && <group scale={0.58 * (scale ?? 1)}>
        <Photograph finish={config.settings.finish} id={content.photo.id} select={() => select(id)} />
      </group>}
      {content.type === "photo-album" && <Album />}
      {content.type === "plaque" && <group rotation={[-0.22, 0, 0]}>
        <meshes.plaque />
      </group>}
    </group>)}
  </SceneStage>;
}

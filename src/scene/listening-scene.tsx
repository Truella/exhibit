"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { templates, type Exhibition, type Vec3 } from "../domain/exhibition";
import { getTrack } from "../templates/listening-room";
import { SceneStage } from "./scene-stage";

function Box({ position, size, color }: { position: Vec3; size: Vec3; color: string }) {
  return <mesh position={position} castShadow receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={0.76} />
  </mesh>;
}

function Sleeve({ position, hue, accent, open, reduced, select }: {
  position: Vec3; hue: string; accent: string; open: boolean; reduced: boolean; select: () => void;
}) {
  const disc = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!disc.current) return;
    disc.current.position.x += ((open ? 0.38 : 0) - disc.current.position.x) * (reduced ? 1 : 1 - Math.exp(-10 * delta));
  });
  return <group position={position} onClick={(event) => { event.stopPropagation(); select(); }}>
    <group ref={disc} position={[0, 0, -0.06]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.03, 40]} />
        <meshStandardMaterial color="#171416" />
      </mesh>
    </group>
    <Box position={[0, 0, 0]} size={[0.9, 0.9, 0.05]} color={hue} />
    <mesh position={[0.03, 0.04, 0.031]}>
      <ringGeometry args={[0.18, 0.31, 36]} />
      <meshStandardMaterial color={accent} />
    </mesh>
    <Box position={[0, -0.32, 0.033]} size={[0.65, 0.04, 0.01]} color="#ead8ae" />
  </group>;
}

function Turntable({ position, hue, loaded, spinning }: {
  position: Vec3; hue: string; loaded: boolean; spinning: boolean;
}) {
  const record = useRef<Group>(null);
  useFrame((_, delta) => { if (spinning && record.current) record.current.rotation.y += delta * 3.49; });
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

export default function ListeningScene({ config, stop, active, playing, reduced, select }: {
  config: Exhibition; stop: string | null; active: string | null; playing: boolean; reduced: boolean; select: (id: string) => void;
}) {
  const template = templates["listening-room"];
  const chosen = config.items.find((item) => item.id === active);
  const hue = chosen?.content.type === "record" ? getTrack(chosen.content.cover.id)?.hue : undefined;
  return <SceneStage config={config} stop={stop} reduced={reduced}>
    <color attach="background" args={["#261c21"]} />
    <ambientLight intensity={0.68} />
    <hemisphereLight args={["#ffdaa5", "#654352", 1.3]} />
    <pointLight position={[3, 2.8, -0.8]} intensity={28} color="#ffb075" />
    <directionalLight position={[-3, 4, 3]} intensity={1.5} color="#ffdfb1" castShadow shadow-mapSize={[1024, 1024]} />
    <Box position={[0, 2, -3.1]} size={[10, 4, 0.2]} color={config.settings.wall} />
    {[-5, 5].map((x) => <Box key={x} position={[x, 2, 1.2]} size={[0.16, 4, 8.5]} color="#604239" />)}
    <Box position={[0, -0.1, 1.5]} size={[10, 0.2, 10]} color="#674b39" />
    <Box position={[0, 0.012, 0.2]} size={[5.6, 0.026, 3.9]} color="#66333b" />
    {[-1.65, -1.5, 1.5, 1.65].map((z) => <Box key={z} position={[0, 0.03, z + 0.2]} size={[5.5, 0.009, 0.045]} color="#a46b5a" />)}
    <Box position={[-1.5, 0.9, -2.22]} size={[3.1, 0.15, 0.8]} color="#593522" />
    <Box position={[-1.5, 0.39, -2.22]} size={[3.1, 0.12, 0.8]} color="#593522" />
    {[-3, -1.5, 0].map((x) => <Box key={x} position={[x, 0.58, -2.22]} size={[0.1, 0.8, 0.8]} color="#593522" />)}
    {Array.from({ length: 12 }, (_, i) => <Box key={i} position={[-2.8 + i * 0.22, 0.63, -2.09]} size={[0.075, 0.37, 0.39]}
      color={["#a77649", "#749184", "#985658", "#d4aa72"][i % 4]} />)}
    <Box position={[1.3, 0.9, -2.22]} size={[2.1, 0.14, 1.4]} color="#96613f" />
    {[0.44, 2.16].map((x) => <Box key={x} position={[x, 0.43, -2.22]} size={[0.13, 0.85, 1.2]} color="#563425" />)}
    {[-1.6, 1.4].map((x, i) => <group key={x} position={[x, 2.72, -2.95]}>
      <Box position={[0, 0, 0]} size={[1.25, 1.1, 0.05]} color={i ? "#628779" : "#c79155"} />
      <mesh position={[0, 0, 0.03]}><ringGeometry args={[0.19, 0.38, 45]} /><meshStandardMaterial color={i ? "#ded6a4" : "#773c37"} /></mesh>
    </group>)}
    <Box position={[3.2, 0.75, -2.4]} size={[0.53, 1.48, 0.55]} color="#3a241c" />
    {[0.39, 0.92, 1.27].map((y) => <mesh key={y} position={[3.2, y, -2.117]}>
      <circleGeometry args={[y === 1.27 ? 0.085 : 0.18, 30]} /><meshStandardMaterial color="#20191c" />
    </mesh>)}
    {config.items.map((item) => {
      const position = template.slots[item.slot].position;
      if (item.content.type === "turntable") return <Turntable key={item.id} position={position}
        hue={hue ?? "#d2a368"} loaded={item.content.recordIds.includes(active ?? "")} spinning={playing && !reduced} />;
      if (item.content.type !== "record") return null;
      const track = getTrack(item.content.cover.id);
      return <Sleeve key={item.id} position={position} hue={track?.hue ?? "#d2a368"}
        accent={track?.accent ?? "#603828"} open={active === item.id} reduced={reduced} select={() => select(item.id)} />;
    })}
  </SceneStage>;
}

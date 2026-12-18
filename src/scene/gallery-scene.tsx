"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace, Vector3 } from "three";
import { drawArtwork } from "../templates/gallery";
import { presets, templates, type Exhibition, type Frame, type Pose, type Vec3 } from "../domain/exhibition";
import { cameraPose, cameraStep } from "./navigation";

function Camera({ pose, reduced }: { pose: Pose; reduced: boolean }) {
  const eye = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(0, 1.8, -3.8), []);
  const aim = useMemo(() => new Vector3(), []);
  useFrame(({ camera }, delta) => {
    eye.set(...pose.eye);
    aim.set(...pose.aim);
    const step = cameraStep(delta, reduced);
    camera.position.lerp(eye, step);
    target.lerp(aim, step);
    camera.lookAt(target);
  });
  return null;
}

function Painting({ frame, position, finish, select }: { frame: Frame; position: Vec3; finish: keyof typeof presets.finish; select: () => void }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    drawArtwork(canvas, frame);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, [frame]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group position={position} onClick={(event) => { event.stopPropagation(); select(); }}>
      <mesh castShadow>
        <boxGeometry args={[2.28, 1.8, 0.12]} />
        <meshStandardMaterial color={presets.finish[finish]} roughness={0.58} />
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

export default function GalleryScene({ config, stop, angle, reduced, select }: {
  config: Exhibition; stop: string | null; angle: number; reduced: boolean; select: (id: string) => void;
}) {
  const { settings } = config;
  const template = templates[config.templateId];
  const tint = presets.warmth[settings.warmth];
  return (
    <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 2.15, 6.2], fov: 56, near: 0.1, far: 35 }}
      fallback={<p className="p-5">3D is unavailable. Use the artwork list below.</p>}>
      <Camera pose={cameraPose(config, stop, angle)} reduced={reduced} />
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
        <meshStandardMaterial color={presets.floor[settings.floor]} roughness={0.84} />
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
      {Object.entries(template.slots).map(([slot, { position: [x] }]) => (
        <group key={slot}>
          <mesh position={[x, 3.44, -2.65]} rotation={[0.38, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.13, 0.24, 16]} />
            <meshStandardMaterial color="#312924" />
          </mesh>
          <pointLight position={[x, 3.27, -2.64]} intensity={settings.intensity} distance={5} color={tint} />

        </group>
      ))}
      {config.items.map(({ id, slot, content }) => content.type === "frame" && (
        <Painting key={id} frame={content} position={template.slots[slot].position}
          finish={settings.finish} select={() => select(id)} />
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

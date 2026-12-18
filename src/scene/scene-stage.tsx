"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, type ReactNode } from "react";
import { Vector3 } from "three";
import { templates, type Exhibition, type Pose } from "../domain/exhibition";
import { cameraPose, cameraStep } from "./navigation";

function Camera({ pose, reduced }: { pose: Pose; reduced: boolean }) {
  const eye = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(0, 1.8, -3.8), []);
  const aim = useMemo(() => new Vector3(), []);
  useFrame(({ camera, invalidate }, delta) => {
    eye.set(...pose.eye);
    aim.set(...pose.aim);
    const step = cameraStep(delta, reduced);
    camera.position.lerp(eye, step);
    target.lerp(aim, step);
    camera.lookAt(target);
    if (camera.position.distanceToSquared(eye) + target.distanceToSquared(aim) > 0.000001) invalidate();
  });
  return null;
}

export function SceneStage({ config, stop, angle = 0, reduced, children }: {
  config: Exhibition; stop: string | null; angle?: number; reduced: boolean; children: ReactNode;
}) {
  return (
    <Canvas frameloop={config.templateId === "memory-room" ? "demand" : "always"} shadows dpr={[1, 1.5]} camera={{ position: templates[config.templateId].overview.eye, fov: 56, near: 0.1, far: 35 }}
      fallback={<p className="p-5">3D is unavailable. Use the controls below.</p>}>
      <Camera pose={cameraPose(config, stop, angle)} reduced={reduced} />
      {children}
    </Canvas>
  );
}

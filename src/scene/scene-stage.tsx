"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, type ReactNode } from "react";
import { Matrix4, Quaternion, Vector3 } from "three";
import { type Exhibition, type Pose } from "../domain/exhibition";
import { cameraPose, cameraStep } from "./navigation";

function Camera({ pose, reduced }: { pose: Pose; reduced: boolean }) {
  const eye = useMemo(() => new Vector3(...pose.eye), [pose.eye]);
  // Rotate along the shortest arc even when a new stop is directly behind us.
  const rotation = useMemo(() => new Quaternion().setFromRotationMatrix(
    new Matrix4().lookAt(eye, new Vector3(...pose.aim), new Vector3(0, 1, 0)),
  ), [eye, pose.aim]);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => { invalidate(); }, [invalidate, rotation, reduced]);
  useFrame(({ camera }, delta) => {
    const step = cameraStep(delta, reduced);
    camera.position.lerp(eye, step);
    camera.quaternion.slerp(rotation, step);
    if (camera.position.distanceToSquared(eye) > 1e-6 || camera.quaternion.angleTo(rotation) > 0.001) invalidate();
  });
  return null;
}

export function SceneStage({ config, stop, angle = 0, reduced, children }: {
  config: Exhibition; stop: string | null; angle?: number; reduced: boolean; children: ReactNode;
}) {
  return (
    <Canvas frameloop="demand" shadows dpr={[1, 1.5]} camera={{ position: cameraPose(config, null).eye, fov: 56, near: 0.1, far: 35 }}
      fallback={<p className="p-5">3D is unavailable. Use the controls below.</p>}>
      <Camera pose={cameraPose(config, stop, angle)} reduced={reduced || config.motion === "instant"} />
      {children}
    </Canvas>
  );
}

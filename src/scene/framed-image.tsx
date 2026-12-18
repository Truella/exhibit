import type { Texture } from "three";
import { presets, type Vec3 } from "../domain/exhibition";

export function FramedImage({ texture, position, finish, select, aspect = 4 / 3 }: {
  texture: Texture; position: Vec3; finish: keyof typeof presets.finish; select: () => void; aspect?: number;
}) {
  const width = Math.min(1.94, 1.455 * aspect);
  const height = width / aspect;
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
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} roughness={0.95} />
      </mesh>
    </group>
  );
}

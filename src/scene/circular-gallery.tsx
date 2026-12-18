import { presets, type Exhibition } from "../domain/exhibition";
import { galleryAngles } from "./navigation";

export function CircularGallery({ settings }: Pick<Exhibition, "settings">) {
  // Nine tangent wall panels give each frame a flat mounting surface.
  const width = 8.2 * Math.tan(Math.PI / 9);
  return <>
    {Array.from({ length: 9 }, (_, index) =>
      <group key={index} rotation={[0, index * Math.PI * 2 / 9, 0]}>
        <mesh receiveShadow position={[0, 2, -4.1]}>
          <boxGeometry args={[width, 4, 0.2]} />
          <meshStandardMaterial color={settings.wall} />
        </mesh>
        {[0.09, 3.87].map((y) => <mesh key={y} position={[0, y, -3.97]}>
          <boxGeometry args={[width, 0.17, 0.07]} />
          <meshStandardMaterial color="#664835" />
        </mesh>)}
        <mesh position={[width / 2 - 0.05, 2, -3.96]}>
          <boxGeometry args={[0.045, 3.8, 0.075]} />
          <meshStandardMaterial color="#aa824c" metalness={0.45} />
        </mesh>
      </group>)}
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[4.4, 64]} />
      <meshStandardMaterial color={presets.floor[settings.floor]} />
    </mesh>
    {[2.9, 3, 3.75].map((r) => <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
      <ringGeometry args={[r, r + 0.035, 96]} />
      <meshStandardMaterial color="#dcaf71" metalness={0.35} />
    </mesh>)}
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4, 0]}>
      <circleGeometry args={[4.4, 64]} />
      <meshStandardMaterial color="#f3e5ce" />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.65, 0]}>
      <torusGeometry args={[2.85, 0.045, 12, 96]} />
      <meshStandardMaterial color="#372c23" />
    </mesh>
    {Object.values(galleryAngles).map((angle) => <group key={angle} rotation={[0, -angle, 0]}>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 0.68, 3.53, -2.77]} rotation={[0.48, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.28, 24]} />
        <meshStandardMaterial color="#332a24" />
      </mesh>)}
      <pointLight position={[0, 3.21, -2.75]} intensity={settings.intensity * 0.68}
        distance={4.8} color={presets.warmth[settings.warmth]} />
    </group>)}
  </>;
}

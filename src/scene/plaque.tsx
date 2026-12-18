export function Plaque() {
  return <group>
    <mesh castShadow>
      <boxGeometry args={[0.45, 0.29, 0.07]} />
      <meshStandardMaterial color="#dfb17f" metalness={0.28} />
    </mesh>
    {[0.05, 0, -0.05].map((y) => <mesh key={y} position={[0, y, 0.036]}>
      <planeGeometry args={[y === -0.05 ? 0.18 : 0.29, 0.014]} />
      <meshStandardMaterial color="#70422e" />
    </mesh>)}
  </group>;
}

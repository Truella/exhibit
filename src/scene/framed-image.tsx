import { useEffect, useState } from "react";
import { SRGBColorSpace, TextureLoader, type Texture } from "three";
import { usePhotoSource } from "../viewer/media-url";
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

export function usePhotoTexture(id: string) {
  const [loaded, setLoaded] = useState<{ source: string; texture: Texture }>();
  const source = usePhotoSource(id);
  useEffect(() => {
    if (!source) return;
    let active = true;
    const map = new TextureLoader().load(source, (image) => {
      image.colorSpace = SRGBColorSpace;
      if (active) setLoaded({ source, texture: image });
    });
    return () => { active = false; map.dispose(); };
  }, [source]);
  return loaded?.source === source ? loaded?.texture : undefined;
}

export function Photograph({ id, select, finish = "walnut" }: { id: string; select: () => void; finish?: keyof typeof presets.finish }) {
  const texture = usePhotoTexture(id);
  return texture ? <FramedImage position={[0, 0, 0]} finish={finish} select={select}
    texture={texture} aspect={texture.image instanceof HTMLImageElement ? texture.image.width / texture.image.height : 1} /> :
    <mesh onClick={select}><boxGeometry args={[2.2, 1.8, 0.08]} /><meshStandardMaterial color="#dbcab4" /></mesh>;
}

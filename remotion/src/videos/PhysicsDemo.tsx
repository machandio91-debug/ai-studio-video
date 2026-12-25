import { ThreeCanvas } from '@remotion/three';
import React from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { useBakedPhysics } from '../components/bakedPhysics';

// Example: 24 boxes fall into a pile. Copy the pattern: build() describes the world, the canvas only draws poses.
const COLORS = ['#38bdf8', '#fbbf24', '#f472b6', '#a3e635'];

const build: Parameters<typeof useBakedPhysics>[0] = (R, world) => {
  world.createCollider(R.ColliderDesc.cuboid(5, 0.25, 4).setTranslation(0, -4, 0));
  return new Array(24).fill(0).map((_, i) => {
    const body = world.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(Math.sin(i * 2.4) * 1.3, 3 + i * 1.1, Math.cos(i * 1.7) * 0.8)
        .setAngvel({ x: (i % 3) - 1, y: 0.5, z: (i % 5) * 0.4 - 0.8 }),
    );
    world.createCollider(R.ColliderDesc.cuboid(0.5, 0.5, 0.5), body);
    return body;
  });
};

export const PhysicsDemo: React.FC = () => {
  const { width, height } = useVideoConfig();
  const poses = useBakedPhysics(build);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#0b1020, #1e293b)' }}>
      {poses ? (
        <ThreeCanvas width={width} height={height} shadows camera={{ position: [0, 4, 15], fov: 50 }}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[5, 10, 6]} intensity={2.2} castShadow />
          <mesh position={[0, -4, 0]} receiveShadow>
            <boxGeometry args={[10, 0.5, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {poses.map((p, i) => (
            <mesh key={i} position={p.position} quaternion={p.quaternion} castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={COLORS[i % COLORS.length]} />
            </mesh>
          ))}
        </ThreeCanvas>
      ) : null}
    </AbsoluteFill>
  );
};

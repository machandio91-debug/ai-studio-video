import RAPIER from '@dimforge/rapier3d-compat';
import React, { useEffect, useState } from 'react';
import { cancelRender, continueRender, delayRender, useCurrentFrame, useVideoConfig } from 'remotion';

// Physics for rendered video. Remotion renders frames out of order in several tabs, and the live <Physics> of
// react-three-rapier then shows the wrong moment. So we run the same Rapier engine once from the start, store
// every body's position for every frame, and each video frame only reads its own row.
export type Pose = { position: [number, number, number]; quaternion: [number, number, number, number] };
type Build = (R: typeof RAPIER, world: RAPIER.World) => RAPIER.RigidBody[];

/** poses[frame][body]. `build` adds the bodies and returns the ones to draw, in order. */
export const bakePhysics = async (build: Build, frames: number, fps: number, gravity = -9.81): Promise<Pose[][]> => {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: gravity, z: 0 });
  const substeps = 2;
  world.timestep = 1 / (fps * substeps);
  const bodies = build(RAPIER, world);
  const poses: Pose[][] = [];
  for (let f = 0; f < frames; f++) {
    poses.push(
      bodies.map((b) => {
        const t = b.translation();
        const q = b.rotation();
        return { position: [t.x, t.y, t.z], quaternion: [q.x, q.y, q.z, q.w] };
      }),
    );
    for (let i = 0; i < substeps; i++) world.step();
  }
  world.free();
  return poses;
};

/** Call it OUTSIDE <ThreeCanvas>. `build` must live outside the component. Returns null until the bake is ready. */
export const useBakedPhysics = (build: Build): Pose[] | null => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const [handle] = useState(() => delayRender('Baking physics'));
  const [poses, setPoses] = useState<Pose[][] | null>(null);
  useEffect(() => {
    bakePhysics(build, durationInFrames, fps).then(setPoses).catch(cancelRender);
  }, [build, durationInFrames, fps]);
  useEffect(() => {
    if (poses) continueRender(handle);
  }, [poses, handle]);
  return poses ? poses[Math.min(frame, poses.length - 1)] : null;
};

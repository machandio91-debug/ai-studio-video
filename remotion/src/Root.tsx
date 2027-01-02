import React from 'react';
import { Composition, Still, staticFile } from 'remotion';
import { ScaleScopeBanner, ScaleScopeLogo } from './videos/ScaleScopeBrand';
import { CyberDemo, CyberDemoProps } from './videos/CyberDemo';
import { BlackHole, BlackHoleProps, BlackHoleThumbArt } from './videos/BlackHole';
import { BlackHoleShort, BlackHoleShortProps, BlackHoleShortCover } from './videos/BlackHoleShort';
import { Shrink, ShrinkProps, ShrinkThumbArt } from './videos/Shrink';
import { MoonFall, MoonFallProps, MoonFallThumbArt } from './videos/MoonFall';
import { Gravity, GravityProps, GravityThumbArt } from './videos/Gravity';
import { Drop, DropProps, DropThumbArt } from './videos/Drop';
import { Gravity5Short, Gravity5ShortProps, Gravity5ShortCover } from './videos/Gravity5Short';
import { UranusShort, UranusShortProps, UranusShortCover } from './videos/UranusShort';
import { FlatEdgeShort, FlatEdgeShortProps, FlatEdgeShortCover } from './videos/FlatEdgeShort';
import { TunnelShort, TunnelShortProps, TunnelShortCover } from './videos/TunnelShort';
import { CliffShort, CliffShortProps, CliffShortCover } from './videos/CliffShort';
import { NoSuitShort, NoSuitShortProps, NoSuitShortCover } from './videos/NoSuitShort';
import { GForceShort, GForceShortProps, GForceShortCover } from './videos/GForceShort';
import { ClimbShort, ClimbShortProps, ClimbShortCover } from './videos/ClimbShort';
import { OrbitShort, OrbitShortProps, OrbitShortCover } from './videos/OrbitShort';
import { LoudShort, LoudShortProps, LoudShortCover } from './videos/LoudShort';
import { PbhShort, PbhShortProps, PbhShortCover } from './videos/PbhShort';
import { StopShort, StopShortProps, StopShortCover } from './videos/StopShort';
import { QuicksandShort, QuicksandShortProps, QuicksandShortCover } from './videos/QuicksandShort';
import { PennyShort, PennyShortProps, PennyShortCover } from './videos/PennyShort';
import { LiftShort, LiftShortProps, LiftShortCover } from './videos/LiftShort';
import { SlipShort, SlipShortProps, SlipShortCover } from './videos/SlipShort';
import { HeatShort, HeatShortProps, HeatShortCover } from './videos/HeatShort';
import { MoonBornShort, MoonBornShortProps, MoonBornShortCover } from './videos/MoonBornShort';
import { FlatEarth, FlatEarthProps, FlatThumbArt, FlatThumbArt2 } from './videos/FlatEarth';
import { Merge, MergeProps, MergeThumbArt } from './videos/Merge';
import { Skies, SkiesProps, SkiesThumbArt } from './videos/Skies';
import { Air, AirProps, AirThumbArt } from './videos/Air';
import { Moons, MoonsProps, MoonsThumbArt } from './videos/Moons';
import { Beach, BeachProps, BeachThumbArt } from './videos/Beach';
import { Speed10, Speed10Props, Speed10ThumbArt } from './videos/Speed10';
import { MoonFallShort, MoonFallShortProps, MoonFallShortCover } from './videos/MoonFallShort';
import { ShrinkShort, ShrinkShortProps, ShrinkShortCover } from './videos/ShrinkShort';
import { NightSky } from './videos/fb/NightSky';
import { Octopus } from './videos/fb/Octopus';
import { DatePalm } from './videos/fb/DatePalm';
import { CtaOverlay } from './components/CtaButton';
import { SpeedShort, SpeedShortProps, SpeedShortCover } from './videos/SpeedShort';
import { FatBreath, FatBreathCover } from './videos/neon/FatBreath';
import { SecondHeart, SecondHeartCover } from './videos/neon/SecondHeart';
import { TextNeck, TextNeckCover } from './videos/neon/TextNeck';
import { Crunches, CrunchesCover } from './videos/neon/Crunches';
import { Steps7000, Steps7000Cover } from './videos/neon/Steps7000';
import { Blink, BlinkCover } from './videos/neon/Blink';
import { HeartPool, HeartPoolCover } from './videos/neon/HeartPool';
import { Sleep24, Sleep24Thumb } from './videos/neon/Sleep24';
import { Yawn, YawnCover } from './videos/neon/Yawn';
import { Knuckles, KnucklesCover } from './videos/neon/Knuckles';
import { Shrink as NeonShrink, ShrinkCover } from './videos/neon/Shrink';
import { NeonBanner, NeonLogo, NeonWatermark } from './videos/neon/NeonBrand';
import { PhysicsDemo } from './videos/PhysicsDemo';
import { Timeline, totalSeconds } from './timeline';
import './fonts.css';

const FPS = 30;

// Duration comes from the Kokoro timeline in public/<folder>/timeline.json.
const fromTimeline = async <P extends { folder: string }>({ props }: { props: P }) => {
  const tl: Timeline = await fetch(staticFile(`${props.folder}/timeline.json`)).then((r) => r.json());
  return { durationInFrames: Math.ceil(totalSeconds(tl) * FPS), props: { ...props, timeline: tl } };
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PhysicsDemo" component={PhysicsDemo} durationInFrames={120} fps={FPS} width={1080} height={1920} />
    <Composition id="CyberDemo" component={CyberDemo} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'demo', timeline: [] } as CyberDemoProps} calculateMetadata={fromTimeline} />
    <Composition id="BlackHole" component={BlackHole} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'blackhole', timeline: [] } as BlackHoleProps} calculateMetadata={fromTimeline} />
    <Composition id="BlackHoleShort" component={BlackHoleShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'blackhole_short', timeline: [] } as BlackHoleShortProps} calculateMetadata={fromTimeline} />
    <Still id="BlackHoleShortCover" component={BlackHoleShortCover} width={1080} height={1920} />
    <Composition id="Shrink" component={Shrink} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'shrink', timeline: [] } as ShrinkProps} calculateMetadata={fromTimeline} />
    <Still id="ShrinkThumbArt" component={ShrinkThumbArt} width={1920} height={1080} />
    <Composition id="ShrinkShort" component={ShrinkShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'shrink_short', timeline: [] } as ShrinkShortProps} calculateMetadata={fromTimeline} />
    <Composition id="Gravity" component={Gravity} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'gravity', timeline: [] } as GravityProps} calculateMetadata={fromTimeline} />
    <Still id="GravityThumbArt" component={GravityThumbArt} width={1920} height={1080} />
    <Composition id="MoonFallShort" component={MoonFallShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'moonfall_short', timeline: [] } as MoonFallShortProps} calculateMetadata={fromTimeline} />
    <Composition id="Gravity5Short" component={Gravity5Short} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'gravity5_short', timeline: [] } as Gravity5ShortProps} calculateMetadata={fromTimeline} />
    <Still id="Gravity5ShortCover" component={Gravity5ShortCover} width={1080} height={1920} />
    <Composition id="UranusShort" component={UranusShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'uranus_short', timeline: [] } as UranusShortProps} calculateMetadata={fromTimeline} />
    <Still id="UranusShortCover" component={UranusShortCover} width={1080} height={1920} />
    <Composition id="FlatEdgeShort" component={FlatEdgeShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'flatedge_short', timeline: [] } as FlatEdgeShortProps} calculateMetadata={fromTimeline} />
    <Still id="FlatEdgeShortCover" component={FlatEdgeShortCover} width={1080} height={1920} />
    <Composition id="TunnelShort" component={TunnelShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'tunnel_short', timeline: [] } as TunnelShortProps} calculateMetadata={fromTimeline} />
    <Still id="TunnelShortCover" component={TunnelShortCover} width={1080} height={1920} />
    <Composition id="CliffShort" component={CliffShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'cliff_short', timeline: [] } as CliffShortProps} calculateMetadata={fromTimeline} />
    <Still id="CliffShortCover" component={CliffShortCover} width={1080} height={1920} />
    <Composition id="NoSuitShort" component={NoSuitShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'nosuit_short', timeline: [] } as NoSuitShortProps} calculateMetadata={fromTimeline} />
    <Still id="NoSuitShortCover" component={NoSuitShortCover} width={1080} height={1920} />
    <Composition id="GForceShort" component={GForceShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'gforce_short', timeline: [] } as GForceShortProps} calculateMetadata={fromTimeline} />
    <Still id="GForceShortCover" component={GForceShortCover} width={1080} height={1920} />
    <Composition id="ClimbShort" component={ClimbShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'climb_short', timeline: [] } as ClimbShortProps} calculateMetadata={fromTimeline} />
    <Still id="ClimbShortCover" component={ClimbShortCover} width={1080} height={1920} />
    <Composition id="OrbitShort" component={OrbitShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'orbit_short', timeline: [] } as OrbitShortProps} calculateMetadata={fromTimeline} />
    <Still id="OrbitShortCover" component={OrbitShortCover} width={1080} height={1920} />
    <Composition id="LoudShort" component={LoudShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'loud_short', timeline: [] } as LoudShortProps} calculateMetadata={fromTimeline} />
    <Still id="LoudShortCover" component={LoudShortCover} width={1080} height={1920} />
    <Composition id="PbhShort" component={PbhShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'pbh_short', timeline: [] } as PbhShortProps} calculateMetadata={fromTimeline} />
    <Still id="PbhShortCover" component={PbhShortCover} width={1080} height={1920} />
    <Composition id="StopShort" component={StopShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'stop_short', timeline: [] } as StopShortProps} calculateMetadata={fromTimeline} />
    <Still id="StopShortCover" component={StopShortCover} width={1080} height={1920} />
    <Composition id="QuicksandShort" component={QuicksandShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'quicksand_short', timeline: [] } as QuicksandShortProps} calculateMetadata={fromTimeline} />
    <Still id="QuicksandShortCover" component={QuicksandShortCover} width={1080} height={1920} />
    <Composition id="PennyShort" component={PennyShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'penny_short', timeline: [] } as PennyShortProps} calculateMetadata={fromTimeline} />
    <Still id="PennyShortCover" component={PennyShortCover} width={1080} height={1920} />
    <Composition id="LiftShort" component={LiftShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'lift_short', timeline: [] } as LiftShortProps} calculateMetadata={fromTimeline} />
    <Still id="LiftShortCover" component={LiftShortCover} width={1080} height={1920} />
    <Composition id="SlipShort" component={SlipShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'slip_short', timeline: [] } as SlipShortProps} calculateMetadata={fromTimeline} />
    <Still id="SlipShortCover" component={SlipShortCover} width={1080} height={1920} />
    <Composition id="HeatShort" component={HeatShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'heat_short', timeline: [] } as HeatShortProps} calculateMetadata={fromTimeline} />
    <Still id="HeatShortCover" component={HeatShortCover} width={1080} height={1920} />
    <Composition id="FlatEarth" component={FlatEarth} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'flat_long', timeline: [] } as FlatEarthProps} calculateMetadata={fromTimeline} />
    <Still id="FlatThumbArt" component={FlatThumbArt} width={1920} height={1080} />
    <Still id="FlatThumbArt2" component={FlatThumbArt2} width={1920} height={1080} />
    <Composition id="Merge" component={Merge} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'merge_long', timeline: [] } as MergeProps} calculateMetadata={fromTimeline} />
    <Still id="MergeThumbArt" component={MergeThumbArt} width={1920} height={1080} />
    <Composition id="Skies" component={Skies} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'skies_long', timeline: [] } as SkiesProps} calculateMetadata={fromTimeline} />
    <Still id="SkiesThumbArt" component={SkiesThumbArt} width={1920} height={1080} />
    <Composition id="Air" component={Air} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'air_long', timeline: [] } as AirProps} calculateMetadata={fromTimeline} />
    <Still id="AirThumbArt" component={AirThumbArt} width={1920} height={1080} />
    <Composition id="Moons" component={Moons} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'moons_long', timeline: [] } as MoonsProps} calculateMetadata={fromTimeline} />
    <Still id="MoonsThumbArt" component={MoonsThumbArt} width={1920} height={1080} />
    <Composition id="Beach" component={Beach} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'beach_long', timeline: [] } as BeachProps} calculateMetadata={fromTimeline} />
    <Still id="BeachThumbArt" component={BeachThumbArt} width={1920} height={1080} />
    <Composition id="Speed10" component={Speed10} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'speed10_long', timeline: [] } as Speed10Props} calculateMetadata={fromTimeline} />
    <Still id="Speed10ThumbArt" component={Speed10ThumbArt} width={1920} height={1080} />
    <Composition id="Drop" component={Drop} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'drop', timeline: [] } as DropProps} calculateMetadata={fromTimeline} />
    <Still id="DropThumbArt" component={DropThumbArt} width={1920} height={1080} />
    <Still id="MoonFallShortCover" component={MoonFallShortCover} width={1080} height={1920} />
    <Still id="ShrinkShortCover" component={ShrinkShortCover} width={1080} height={1920} />
    <Composition id="MoonFall" component={MoonFall} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'moonfall', timeline: [] } as MoonFallProps} calculateMetadata={fromTimeline} />
    <Still id="MoonFallThumbArt" component={MoonFallThumbArt} width={1920} height={1080} />
    <Still id="BlackHoleThumbArt" component={BlackHoleThumbArt} width={1920} height={1080} />
    <Composition id="FbNightSky" component={NightSky} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_night_sky', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbOctopus" component={Octopus} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_octopus', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="CtaOverlay" component={CtaOverlay} width={1080} height={300} fps={30} durationInFrames={66} defaultProps={{ kind: 'subscribe' as const }} />
    <Composition id="FbDatePalm" component={DatePalm} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_date_palm', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="MoonBornShort" component={MoonBornShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'moonborn_short', timeline: [] } as MoonBornShortProps} calculateMetadata={fromTimeline} />
    <Still id="MoonBornShortCover" component={MoonBornShortCover} width={1080} height={1920} />
    <Composition id="SpeedShort" component={SpeedShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'speed2x_short', timeline: [] } as SpeedShortProps} calculateMetadata={fromTimeline} />
    <Still id="SpeedShortCover" component={SpeedShortCover} width={1080} height={1920} />
    <Composition id="NeonFatBreath" component={FatBreath} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_fatbreath', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonFatBreathCover" component={FatBreathCover} width={1080} height={1920} />
    <Composition id="NeonSecondHeart" component={SecondHeart} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_secondheart', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonSecondHeartCover" component={SecondHeartCover} width={1080} height={1920} />
    <Composition id="NeonShrink" component={NeonShrink} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_shrink', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonShrinkCover" component={ShrinkCover} width={1080} height={1920} />
    <Composition id="NeonSleep24" component={Sleep24} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_sleep24', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonSleep24Thumb" component={Sleep24Thumb} width={1920} height={1080} />
    <Composition id="NeonYawn" component={Yawn} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_yawn', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonYawnCover" component={YawnCover} width={1080} height={1920} />
    <Composition id="NeonKnuckles" component={Knuckles} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_knuckles', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonKnucklesCover" component={KnucklesCover} width={1080} height={1920} />
    <Composition id="NeonHeartPool" component={HeartPool} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_heartpool', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonHeartPoolCover" component={HeartPoolCover} width={1080} height={1920} />
    <Composition id="NeonBlink" component={Blink} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_blink', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonBlinkCover" component={BlinkCover} width={1080} height={1920} />
    <Composition id="NeonTextNeck" component={TextNeck} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_textneck', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonTextNeckCover" component={TextNeckCover} width={1080} height={1920} />
    <Composition id="NeonCrunches" component={Crunches} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_crunches', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonCrunchesCover" component={CrunchesCover} width={1080} height={1920} />
    <Composition id="NeonSteps7000" component={Steps7000} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_steps7000', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonSteps7000Cover" component={Steps7000Cover} width={1080} height={1920} />
    <Still id="NeonLogo" component={NeonLogo} width={800} height={800} />
    <Still id="NeonWatermark" component={NeonWatermark} width={150} height={150} />
    <Still id="NeonBanner" component={NeonBanner} width={2560} height={1440} />
    <Still id="ScaleScopeLogo" component={ScaleScopeLogo} width={800} height={800} />
    <Still id="ScaleScopeBanner" component={ScaleScopeBanner} width={2560} height={1440} />
  </>
);

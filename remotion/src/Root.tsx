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
import { MoonBornShort, MoonBornShortProps, MoonBornShortCover } from './videos/MoonBornShort';
import { FlatEarth, FlatEarthProps, FlatThumbArt } from './videos/FlatEarth';
import { Merge, MergeProps, MergeThumbArt } from './videos/Merge';
import { Skies, SkiesProps, SkiesThumbArt } from './videos/Skies';
import { Air, AirProps, AirThumbArt } from './videos/Air';
import { MoonFallShort, MoonFallShortProps, MoonFallShortCover } from './videos/MoonFallShort';
import { ShrinkShort, ShrinkShortProps, ShrinkShortCover } from './videos/ShrinkShort';
import { NightSky } from './videos/fb/NightSky';
import { Octopus } from './videos/fb/Octopus';
import { DatePalm } from './videos/fb/DatePalm';
import { Lightning } from './videos/fb/Lightning';
import { Flamingo } from './videos/fb/Flamingo';
import { Drip } from './videos/fb/Drip';
import { VenusDay } from './videos/fb/VenusDay';
import { Sloth } from './videos/fb/Sloth';
import { Qanat } from './videos/fb/Qanat';
import { Teaspoon } from './videos/fb/Teaspoon';
import { Oldest } from './videos/fb/Oldest';
import { Zai } from './videos/fb/Zai';
import { Rings } from './videos/fb/Rings';
import { Fastest } from './videos/fb/Fastest';
import { Olla } from './videos/fb/Olla';
import { MoonDrift } from './videos/fb/MoonDrift';
import { Divers } from './videos/fb/Divers';
import { Winds } from './videos/fb/Winds';
import { Journeys } from './videos/fb/Journeys';
import { Hornbill } from './videos/fb/Hornbill';
import { AuroraPost, AuroraStory, HornbillPost, HornbillStory, FogPost, FogStory } from './videos/fb/SocialStills';
import { CtaOverlay } from './components/CtaButton';
import { Coldest } from './videos/fb/Coldest';
import { SleepLeast } from './videos/fb/SleepLeast';
import { OasisFloors } from './videos/fb/OasisFloors';
import { ColdPost, ColdStory, SleepPost, SleepStory, OasisPost, OasisStory } from './videos/fb/SocialStills2';
import { Aurora } from './videos/fb/Aurora';
import { FogNets } from './videos/fb/FogNets';
import { AshVines } from './videos/fb/AshVines';
import { Runoff } from './videos/fb/Runoff';
import { SpeedShort, SpeedShortProps, SpeedShortCover } from './videos/SpeedShort';
import { FatBreath, FatBreathCover } from './videos/neon/FatBreath';
import { SecondHeart, SecondHeartCover } from './videos/neon/SecondHeart';
import { TextNeck, TextNeckCover } from './videos/neon/TextNeck';
import { withFollow } from './videos/fb/NeonFollow';
import { Mercury } from './videos/fb/Mercury';
import { Meerkat } from './videos/fb/Meerkat';
import { Sunsets } from './videos/fb/Sunsets';
import { Woodpecker } from './videos/fb/Woodpecker';
import { JupiterFall } from './videos/fb/JupiterFall';
import { SaturnPost, SaturnStory, HeartPost, HeartStory, NeonPoolPost, NeonPoolStory } from './videos/fb/SocialStills7';
import { SaturnMoon } from './videos/fb/SaturnMoon';
import { Heartbeat } from './videos/fb/Heartbeat';
import { CometTail } from './videos/fb/CometTail';
import { CometPost, CometStory, OwlPost, OwlStory, NeonKnucklesPost, NeonKnucklesStory } from './videos/fb/SocialStills8';
import { OwlNeck } from './videos/fb/OwlNeck';
import { DesertCircles } from './videos/fb/DesertCircles';
import { CrowFaces } from './videos/fb/CrowFaces';
import { YearTrip } from './videos/fb/YearTrip';
import { CrowPost, CrowStory, NeonShrinkPost, NeonShrinkStory, OrbitPost, OrbitStory } from './videos/fb/SocialStills6';
import { Chameleon } from './videos/fb/Chameleon';
import { ChameleonPost, ChameleonStory, JupiterPost, JupiterStory, NeonBlinkPost, NeonBlinkStory } from './videos/fb/SocialStills5';
import { NeonCalfPost, NeonCalfStory, SunsetsPost, SunsetsStory, WoodpeckerPost, WoodpeckerStory } from './videos/fb/SocialStills4';
import { MeerkatPost, MeerkatStory, MercuryPost, MercuryStory, NeonFatPost, NeonFatStory } from './videos/fb/SocialStills3';
import { NeonNeckPost, NeonNeckStory } from './videos/fb/NeonSocial';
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

const FbTextNeck = withFollow(TextNeck);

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
    <Composition id="FlatEarth" component={FlatEarth} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'flat_long', timeline: [] } as FlatEarthProps} calculateMetadata={fromTimeline} />
    <Still id="FlatThumbArt" component={FlatThumbArt} width={1920} height={1080} />
    <Composition id="Merge" component={Merge} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'merge_long', timeline: [] } as MergeProps} calculateMetadata={fromTimeline} />
    <Still id="MergeThumbArt" component={MergeThumbArt} width={1920} height={1080} />
    <Composition id="Skies" component={Skies} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'skies_long', timeline: [] } as SkiesProps} calculateMetadata={fromTimeline} />
    <Still id="SkiesThumbArt" component={SkiesThumbArt} width={1920} height={1080} />
    <Composition id="Air" component={Air} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'air_long', timeline: [] } as AirProps} calculateMetadata={fromTimeline} />
    <Still id="AirThumbArt" component={AirThumbArt} width={1920} height={1080} />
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
    <Composition id="FbDatePalm" component={DatePalm} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_date_palm', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbLightning" component={Lightning} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_lightning', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbFlamingo" component={Flamingo} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_flamingo', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbDrip" component={Drip} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_drip', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbVenusDay" component={VenusDay} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_venus_day', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbSloth" component={Sloth} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_sloth', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbQanat" component={Qanat} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_qanat', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbTeaspoon" component={Teaspoon} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_teaspoon', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbOldest" component={Oldest} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_oldest', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbZai" component={Zai} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_zai', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbRings" component={Rings} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_rings', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbFastest" component={Fastest} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_fastest', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbOlla" component={Olla} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_olla', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbMoonDrift" component={MoonDrift} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_moon', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbDivers" component={Divers} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_divers', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbRunoff" component={Runoff} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_runoff', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbWinds" component={Winds} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_winds', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbJourneys" component={Journeys} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_journeys', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="CtaOverlay" component={CtaOverlay} width={1080} height={300} fps={30} durationInFrames={66} defaultProps={{ kind: 'subscribe' as const }} />
    <Composition id="FbColdest" component={Coldest} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_coldest', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="FbColdPost" component={ColdPost} width={1080} height={1350} />
    <Still id="FbColdStory" component={ColdStory} width={1080} height={1920} />
    <Composition id="FbSleepLeast" component={SleepLeast} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_sleep', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="FbSleepPost" component={SleepPost} width={1080} height={1350} />
    <Still id="FbSleepStory" component={SleepStory} width={1080} height={1920} />
    <Composition id="FbOasisFloors" component={OasisFloors} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_oasis', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="FbOasisPost" component={OasisPost} width={1080} height={1350} />
    <Still id="FbOasisStory" component={OasisStory} width={1080} height={1920} />
    <Still id="FbAuroraPost" component={AuroraPost} width={1080} height={1350} />
    <Still id="FbAuroraStory" component={AuroraStory} width={1080} height={1920} />
    <Still id="FbHornbillPost" component={HornbillPost} width={1080} height={1350} />
    <Still id="FbHornbillStory" component={HornbillStory} width={1080} height={1920} />
    <Still id="FbFogPost" component={FogPost} width={1080} height={1350} />
    <Still id="FbFogStory" component={FogStory} width={1080} height={1920} />
    <Composition id="FbAurora" component={Aurora} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_aurora', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbFogNets" component={FogNets} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_fognets', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbHornbill" component={Hornbill} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_hornbill', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbAshVines" component={AshVines} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_ashvines', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="MoonBornShort" component={MoonBornShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'moonborn_short', timeline: [] } as MoonBornShortProps} calculateMetadata={fromTimeline} />
    <Still id="MoonBornShortCover" component={MoonBornShortCover} width={1080} height={1920} />
    <Composition id="SpeedShort" component={SpeedShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'speed2x_short', timeline: [] } as SpeedShortProps} calculateMetadata={fromTimeline} />
    <Still id="SpeedShortCover" component={SpeedShortCover} width={1080} height={1920} />
    <Composition id="NeonFatBreath" component={FatBreath} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_fatbreath', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="NeonFatBreathCover" component={FatBreathCover} width={1080} height={1920} />
    <Composition id="FbNeonTextNeck" component={FbTextNeck} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'neon_textneck_fb', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbSunsets" component={Sunsets} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_sunsets', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbWoodpecker" component={Woodpecker} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_woodpecker', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="FbSunsetsPost" component={SunsetsPost} width={1080} height={1350} />
    <Still id="FbSunsetsStory" component={SunsetsStory} width={1080} height={1920} />
    <Still id="FbWoodpeckerPost" component={WoodpeckerPost} width={1080} height={1350} />
    <Still id="FbWoodpeckerStory" component={WoodpeckerStory} width={1080} height={1920} />
    <Composition id="FbYearTrip" component={YearTrip} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_orbit', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbCrow" component={CrowFaces} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_crow', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbJupiter" component={JupiterFall} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_jupiter', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbChameleon" component={Chameleon} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_chameleon', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbSaturnMoon" component={SaturnMoon} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_saturnmoon', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbHeartbeat" component={Heartbeat} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_heartbeat', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbComet" component={CometTail} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_comet', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbOwl" component={OwlNeck} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_owl', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbDesertCircles" component={DesertCircles} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_circles', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="FbCometPost" component={CometPost} width={1080} height={1350} />
    <Still id="FbCometStory" component={CometStory} width={1080} height={1920} />
    <Still id="FbOwlPost" component={OwlPost} width={1080} height={1350} />
    <Still id="FbOwlStory" component={OwlStory} width={1080} height={1920} />
    <Still id="FbNeonKnucklesPost" component={NeonKnucklesPost} width={1080} height={1350} />
    <Still id="FbNeonKnucklesStory" component={NeonKnucklesStory} width={1080} height={1920} />
    <Still id="FbSaturnPost" component={SaturnPost} width={1080} height={1350} />
    <Still id="FbSaturnStory" component={SaturnStory} width={1080} height={1920} />
    <Still id="FbHeartPost" component={HeartPost} width={1080} height={1350} />
    <Still id="FbHeartStory" component={HeartStory} width={1080} height={1920} />
    <Still id="FbNeonPoolPost" component={NeonPoolPost} width={1080} height={1350} />
    <Still id="FbNeonPoolStory" component={NeonPoolStory} width={1080} height={1920} />
    <Still id="FbOrbitPost" component={OrbitPost} width={1080} height={1350} />
    <Still id="FbOrbitStory" component={OrbitStory} width={1080} height={1920} />
    <Still id="FbCrowPost" component={CrowPost} width={1080} height={1350} />
    <Still id="FbCrowStory" component={CrowStory} width={1080} height={1920} />
    <Still id="FbNeonShrinkPost" component={NeonShrinkPost} width={1080} height={1350} />
    <Still id="FbNeonShrinkStory" component={NeonShrinkStory} width={1080} height={1920} />
    <Still id="FbJupiterPost" component={JupiterPost} width={1080} height={1350} />
    <Still id="FbJupiterStory" component={JupiterStory} width={1080} height={1920} />
    <Still id="FbChameleonPost" component={ChameleonPost} width={1080} height={1350} />
    <Still id="FbChameleonStory" component={ChameleonStory} width={1080} height={1920} />
    <Still id="FbNeonBlinkPost" component={NeonBlinkPost} width={1080} height={1350} />
    <Still id="FbNeonBlinkStory" component={NeonBlinkStory} width={1080} height={1920} />
    <Still id="FbNeonCalfPost" component={NeonCalfPost} width={1080} height={1350} />
    <Still id="FbNeonCalfStory" component={NeonCalfStory} width={1080} height={1920} />
    <Composition id="FbMercury" component={Mercury} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_mercury', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbMeerkat" component={Meerkat} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_meerkat', timeline: [] }} calculateMetadata={fromTimeline} />
    <Still id="FbMercuryPost" component={MercuryPost} width={1080} height={1350} />
    <Still id="FbMercuryStory" component={MercuryStory} width={1080} height={1920} />
    <Still id="FbMeerkatPost" component={MeerkatPost} width={1080} height={1350} />
    <Still id="FbMeerkatStory" component={MeerkatStory} width={1080} height={1920} />
    <Still id="FbNeonFatPost" component={NeonFatPost} width={1080} height={1350} />
    <Still id="FbNeonFatStory" component={NeonFatStory} width={1080} height={1920} />
    <Still id="FbNeonNeckPost" component={NeonNeckPost} width={1080} height={1350} />
    <Still id="FbNeonNeckStory" component={NeonNeckStory} width={1080} height={1920} />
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

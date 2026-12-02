import { Hero } from '../components/hero/Hero';
import { SideIndicator } from '../components/scenes/SideIndicator';
import { MindsetStrip } from '../components/scenes/MindsetStrip';
import { GarageStrip } from '../components/scenes/GarageStrip';
import { SkillsTicker } from '../components/scenes/SkillsTicker';
import { FinishLine } from '../components/scenes/FinishLine';
import { F1Lab } from '../components/scenes/F1Lab';
import { F1Showcase } from '../components/showcase/F1Showcase';
import { EngineeringProjects } from '../components/showcase/EngineeringProjects';
import { Achievements } from '../components/scenes/Achievements';
import { usePageMeta } from '../hooks/usePageMeta';

export default function Home() {
  usePageMeta('', 'AI and software engineer building intelligent systems, inspired by motorsport performance engineering.');
  return (
    <>
      <SideIndicator />
      <Hero />
      <MindsetStrip />
      <GarageStrip />
      <SkillsTicker />
      <F1Showcase />
      <EngineeringProjects />
      <F1Lab />
      <Achievements />
      <FinishLine />
    </>
  );
}

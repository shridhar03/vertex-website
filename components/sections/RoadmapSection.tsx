import { Reveal } from '@/components/motion/Reveal'
import { Roadmap } from '@/components/shared/Roadmap'
import { T } from '@/components/providers/lang'
import { SceneTrigger } from './SceneTrigger'

export function RoadmapSection() {
  return (
    <section aria-labelledby="roadmap-title" className="container-v section-v">
      <SceneTrigger scene="roadmap" />
      <Reveal><h2 id="roadmap-title" className="font-display text-3xl font-semibold md:text-5xl"><T k="home.roadmapTitle" /></h2></Reveal>
      <div className="mt-12"><Roadmap /></div>
    </section>
  )
}

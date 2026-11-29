import type { Metadata } from 'next'
import { site } from '@/content/site'
import { Hero } from '@/components/sections/Hero'
import { TechMarquee } from '@/components/sections/TechMarquee'
import { WhyVertex } from '@/components/sections/WhyVertex'
import { CourseCards } from '@/components/sections/CourseCards'
import { LearningPath } from '@/components/sections/LearningPath'
import { StackStory } from '@/components/sections/StackStory'
import { RoadmapSection } from '@/components/sections/RoadmapSection'
import { ProjectsShowcase } from '@/components/sections/ProjectsShowcase'
import { LiveProject } from '@/components/sections/LiveProject'
import { Mentors } from '@/components/sections/Mentors'
import { HomeFaq } from '@/components/sections/HomeFaq'
import { EnquiryCta } from '@/components/sections/EnquiryCta'

export const metadata: Metadata = {
  title: 'Vertex Technologies | Python & Java Full Stack Courses in Satara',
  description: site.description,
  alternates: { canonical: '/' },
}

export default function Home() {
  return (
    <>
      <Hero />
      <TechMarquee />
      <WhyVertex />
      <CourseCards />
      <LearningPath />
      <StackStory />
      <RoadmapSection />
      <ProjectsShowcase />
      <LiveProject />
      <Mentors />
      <HomeFaq />
      <EnquiryCta />
    </>
  )
}

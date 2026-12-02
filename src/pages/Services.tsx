import Blueprint from './services/Blueprint'
import Matrix from './services/Matrix'
import { DarkBlock, HandOff, SolutionsHero, StagePath } from './services/Lifecycle'

// Solutions / Services (Figma "Solutions"), one journey: the dark block (opening, then the three stages along one
// path), the gold dot falls out of it into the light page and becomes the core the GCC blueprint builds on, then the
// capability matrix (the wireframe's table) as the finale, then the shared footer.
export default function Services() {
  return (
    <>
      <DarkBlock>
        <SolutionsHero />
        <StagePath />
      </DarkBlock>
      <Blueprint />
      <HandOff />
      <Matrix />
    </>
  )
}

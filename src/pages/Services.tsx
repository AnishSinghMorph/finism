import Capabilities from './services/Capabilities'
import { DarkBlock, HandOff, SolutionsHero, StagePath } from './services/Lifecycle'

// Solutions / Services (Figma "Solutions", node 236:6), one journey: the dark block (opening, then the three stages along
// one path), the orb falls from the path's end into the capability deck, where it becomes the orb
// each capability's photograph opens out of; then the shared footer.
export default function Services() {
  return (
    <>
      <DarkBlock>
        <SolutionsHero />
        <StagePath />
      </DarkBlock>
      <Capabilities />
      <HandOff />
    </>
  )
}

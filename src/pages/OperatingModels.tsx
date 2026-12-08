import { DarkBlock } from '../components/DarkHero'
import ControlScene from './models/ControlScene'
import HeroStack from './models/HeroStack'

// Operating Models: the dark opening (heading left, the five-layer control stack right), then the model card and the
// floor (Figma 247:287), then the shared footer.
export default function OperatingModels() {
  return (
    <>
      {/* a short fade, so the black gives way before the glow ends (no dark band across the middle) */}
      <DarkBlock round={false} fade="520px"><HeroStack /></DarkBlock>
      <ControlScene />
    </>
  )
}

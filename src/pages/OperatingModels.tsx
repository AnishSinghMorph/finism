import { DarkBlock, DarkHeroText } from '../components/DarkHero'
import ControlScene from './models/ControlScene'

// Operating Models: the dark opening shared with Services, then the floor scene (Figma 247:287: the five models from
// least to most control, how each works, who it suits, how much control), then the shared footer.
export default function OperatingModels() {
  return (
    <>
      <DarkBlock fade="max(46vw, 760px)">
        <DarkHeroText eyebrow="Solutions / Operating models" title="Choose the model that fits your" accent="objectives" intro="No model is best for everyone. Compare them on control, speed and investment." />
      </DarkBlock>
      <ControlScene />
    </>
  )
}

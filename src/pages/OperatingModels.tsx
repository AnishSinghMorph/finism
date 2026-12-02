import CtaBand from '../components/CtaBand'
import { DarkBlock, DarkHeroText } from '../components/DarkHero'
import ControlScene from './models/ControlScene'

// Operating Models (wireframe page 8): the dark opening, then the desk-floor scene on white, which walks the five models from
// least to most control (how each works, who it suits, how much control), then the Readiness Check prompt. No table:
// it only repeated what the scene already shows.
export default function OperatingModels() {
  return (
    <>
      <DarkBlock fade="max(46vw, 760px)">
        <DarkHeroText eyebrow="Solutions / Operating models" title="Choose the model that fits your" accent="objectives" intro="No model is best for everyone. Compare them on control, speed and investment." />
      </DarkBlock>
      <ControlScene />
      <CtaBand title="Not sure which fits? Answer three questions and see a likely shortlist." label="Take the Readiness Check" to="/plan-your-gcc/readiness-check" />
    </>
  )
}

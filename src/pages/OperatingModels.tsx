import CtaBand from '../components/CtaBand'
import { DarkBlock, DarkHeroText } from '../components/DarkHero'
import ControlScene, { ORDER } from './models/ControlScene'
import ModelsTable from './models/ModelsTable'

// Operating Models (wireframe page 8): the dark opening, the control-track scene (the five models from least to most
// control, the orb riding the track), then the comparison table as the finale and the Readiness Check prompt.
// The wireframe's intro is split between the hero and the table heading so no line appears twice.
export default function OperatingModels() {
  return (
    <>
      <DarkBlock fade="max(46vw, 760px)">
        <DarkHeroText eyebrow="Solutions / Operating models" title="Choose the model that fits your" accent="objectives" intro="No model is best for everyone." />
        <ControlScene />
      </DarkBlock>
      <ModelsTable order={ORDER} />
      <CtaBand title="Not sure which fits? Answer three questions and see a likely shortlist." label="Take the Readiness Check" to="/plan-your-gcc/readiness-check" />
    </>
  )
}

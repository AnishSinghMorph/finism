import ControlScene from './models/ControlScene'

// Operating Models (Figma 247:287): the page is the floor scene alone (the five models from least to most control: how
// each works, who it suits, how much control), then the shared footer.
export default function OperatingModels() {
  return (
    <>
      <h1 className="sr-only">Operating models: choose the model that fits your objectives</h1>
      <ControlScene />
    </>
  )
}

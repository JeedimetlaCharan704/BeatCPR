import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"

@component
export class BeatCPRWelcomeScenario extends Scenario {
  async run(): Promise<void> {
    // Observe WELCOME before its configured 3 second timeout advances to PLACE.
    await sleep(100)
    const welcome = findSceneObjectByName("WelcomeText")
    const status = findSceneObjectByName("StatusText")
    const reticle = findSceneObjectByName("PlacementReticle")
    const welcomeText = welcome.getComponent("Component.Text3D") as Text3D

    expect(welcome.enabled).toBe(true)
    expect(welcomeText.text.includes("Not a medical device.")).toBe(true)

    await sleep(3200)

    expect(welcome.enabled).toBe(false)
    expect(status.enabled).toBe(true)
    expect((status.getComponent("Component.Text3D") as Text3D).text.includes("Look at a flat surface")).toBe(true)
    expect(reticle.enabled).toBe(true)
  }
}

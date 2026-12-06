import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {InputProvider} from "./InputProvider"

@component
export class BeatCPRWelcomeScenario extends Scenario {
  async run(): Promise<void> {
    // Reset to WELCOME when LEAF starts; preview startup may already have passed the 3s welcome window.
    const inputObj = findSceneObjectByName("InputProvider")
    const inputComp = inputObj.getComponent(InputProvider.getTypeName()) as InputProvider
    expect(!!inputComp).toBe(true)
    inputComp.onAction("reset")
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

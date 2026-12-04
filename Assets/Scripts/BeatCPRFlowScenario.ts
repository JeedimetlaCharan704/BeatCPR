import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {BeatCPRController} from "./BeatCPRController"
import {InputProvider} from "./InputProvider"

@component
export class BeatCPRFlowScenario extends Scenario {
  async run(): Promise<void> {
    await sleep(3400)
    const beatObj = findSceneObjectByName("BeatCPR")
    const ctrl = beatObj.getComponent(BeatCPRController.getTypeName()) as BeatCPRController
    expect(!!ctrl).toBe(true)

    const chestTarget = findSceneObjectByName("ChestTarget")
    const statusObj = findSceneObjectByName("StatusText")
    const counterObj = findSceneObjectByName("CounterText")
    const bpmObj = findSceneObjectByName("BpmText")
    const summaryCard = findSceneObjectByName("SummaryCard")

    // InputProvider is a sibling SceneObject under BeatCPR, not a component on BeatCPR itself.
    const inputObj = findSceneObjectByName("InputProvider")
    const inputComp = inputObj.getComponent(InputProvider.getTypeName()) as InputProvider
    expect(!!inputComp).toBe(true)

    inputComp.onAction("place")
    await sleep(250)
    expect(ctrl.getState().state).toBe("READY")
    expect(chestTarget.enabled).toBe(true)

    for (let i = 0; i < 4; i++) {
      inputComp.onAction("press")
      await sleep(545)
    }

    const compSnap = ctrl.getState()
    expect(compSnap.state).toBe("COMPRESS")
    expect(compSnap.totalCompressions).toBe(4)
    expect(statusObj.enabled).toBe(true)
    expect(counterObj.enabled).toBe(true)
    expect(bpmObj.enabled).toBe(true)

    const padBase = findSceneObjectByName("PracticeTorsoBase")
    expect(!!padBase && padBase.enabled).toBe(true)

    inputComp.onAction("end")
    await sleep(250)
    expect(ctrl.getState().state).toBe("SUMMARY")
    expect(summaryCard.enabled).toBe(true)

    inputComp.onAction("restart")
    await sleep(250)
    expect(ctrl.getState().state).toBe("PLACE")
    expect(summaryCard.enabled).toBe(false)
  }
}

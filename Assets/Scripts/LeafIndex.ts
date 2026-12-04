import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {BeatCPRWelcomeScenario} from "./BeatCPRWelcomeScenario"
import {BeatCPRFlowScenario} from "./BeatCPRFlowScenario"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {
      id: "beatcpr-welcome-to-place",
      typename: BeatCPRWelcomeScenario.getTypeName(),
    },
    {
      id: "beatcpr-ready-compress-summary",
      typename: BeatCPRFlowScenario.getTypeName(),
    },
  ]
}

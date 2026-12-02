import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {BeatCPRWelcomeScenario} from "./BeatCPRWelcomeScenario"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {
      id: "beatcpr-welcome-to-place",
      typename: BeatCPRWelcomeScenario.getTypeName(),
    },
  ]
}

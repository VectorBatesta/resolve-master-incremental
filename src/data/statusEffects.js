import { EXPLORATION_MOVEMENT_COST, RESOURCE_DEFINITIONS } from "./resources.js";
import { getCondensationFailureChance, getCondensationOutput } from "../game/resources.js";

export const SELF_EXAMINATION_CURSE_IDS = [
    "movementImpairment",
    "workImpairment",
    "hardOfHearing",
    "blindness",
    "bleeding"
];

export const STATUS_EFFECT_DEFINITIONS = {
    essenceHindrance: {
        imageName: "placeholder.png",
        title: "Essence Accumulation Hindrance",
        description: "Something is resisting your attempts to accumulate essence.",
        amountLines: 1,
        curse: true,
        revealStatusKey: "essenceHindranceRevealed",
        isVisible(gameVariables) {
            return gameVariables.status.essenceHindranceRevealed;
        },
        getDetailTexts(gameVariables) {
            return [
                {
                    label: "Curse Power: ",
                    value: String(gameVariables.modifiers.essenceHindrance)
                }
            ];
        }
    },
    condensationHindrance: {
        imageName: "placeholder.png",
        title: "Essence Condensation Hindrance",
        description: "Something is destabilizing your attempts to condense essence.",
        amountLines: 1,
        curse: true,
        revealStatusKey: "condensationHindranceRevealed",
        isVisible(gameVariables) {
            return gameVariables.status.condensationHindranceRevealed;
        },
        getDetailTexts() {
            return [
                {
                    label: "Current failure chance: ",
                    value: (getCondensationFailureChance() * 100).toFixed(1) + "%"
                }
            ];
        }
    },
    movementImpairment: {
        imageName: "placeholder.png",
        title: "Movement Impairment",
        description: "Your body is missing something fundamental for movement.",
        amountLines: 2,
        curse: true,
        purgeOnly: true,
        revealBucket: "selfExamination",
        revealStatusKey: "movementImpairmentRevealed",
        isVisible(gameVariables) {
            return gameVariables.status.movementImpairmentRevealed;
        },
        getDetailTexts() {
            return ["You don't have the right leg."];
        },
        getCultivationDetail() {
            return { label: "costs more to explore: ", value: EXPLORATION_MOVEMENT_COST.toFixed(2) };
        }
    },
    workImpairment: {
        imageName: "placeholder.png",
        title: "Work Impairment",
        description: "Even simple physical work is severely limited.",
        amountLines: 2,
        curse: true,
        purgeOnly: true,
        revealBucket: "selfExamination",
        revealStatusKey: "workImpairmentRevealed",
        isVisible(gameVariables) {
            return gameVariables.status.workImpairmentRevealed;
        },
        getDetailTexts() {
            return ["You don't have the left arm."];
        },
        getCultivationDetail() {
            return { label: "cultivation is inefficient: ", value: "[value]" };
        }
    },
    hardOfHearing: {
        imageName: "placeholder.png",
        title: "Hard of Hearing",
        description: "The world reaches you without sound.",
        amountLines: 1,
        curse: true,
        purgeOnly: true,
        revealBucket: "selfExamination",
        revealStatusKey: "hardOfHearingRevealed",
        isVisible(gameVariables) {
            return gameVariables.status.hardOfHearingRevealed;
        },
        getDetailTexts() {
            return ["You are deaf."];
        }
    },
    blindness: {
        imageName: "placeholder.png",
        title: "Blindness",
        description: "Your sight is severely damaged.",
        amountLines: 3,
        curse: true,
        purgeOnly: true,
        revealBucket: "selfExamination",
        revealStatusKey: "blindnessRevealed",
        isVisible(gameVariables) {
            return gameVariables.status.blindnessRevealed;
        },
        getDetailTexts() {
            return [
                "Blind in the right eye.",
                "Your left eye is missing."
            ];
        },
        getCultivationDetail(gameVariables) {
            return {
                label: "things far away are hidden: view distance is ",
                value: String(gameVariables.modifiers.explorationViewDistance)
            };
        }
    },
    bleeding: {
        imageName: "placeholder.png",
        title: "Bleeding",
        description: "Your body is failing to retain its blood.",
        amountLines: 2,
        curse: true,
        purgeOnly: true,
        critical: true,
        revealBucket: "selfExamination",
        revealStatusKey: "bleedingRevealed",
        isVisible(gameVariables) {
            return gameVariables.status.bleedingRevealed;
        },
        isCritical(gameVariables) {
            return !gameVariables.progression.triggers.bleedingStemmed;
        },
        getDetailTexts(gameVariables) {
            if (gameVariables.progression.triggers.bleedingStemmed) {
                return ["The bleeding has been stemmed."];
            }

            return ["Currently losing blood rapidly."];
        },
        getCultivationDetail(gameVariables) {
            const fullOutput = RESOURCE_DEFINITIONS.essence.condensation.outputAfterBleeding;
            const output = getCondensationOutput();
            const efficiency = (output / fullOutput) * 100;

            return {
                label: gameVariables.progression.triggers.bleedingStemmed
                    ? "Condensation recovered: "
                    : "simply holding it in takes effort, which could be used elsewhere: ",
                value: Number(efficiency.toFixed(1)) + "%",
                suffix: " of condensation"
            };
        }
    }
};

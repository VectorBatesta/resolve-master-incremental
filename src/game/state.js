import { RESOURCE_DEFINITIONS } from "../data/resources.js";

export const SAVE_VERSION = 12;

function createDefaultResources() {
    const resources = {};

    for (const [resourceId, definition] of Object.entries(RESOURCE_DEFINITIONS)) {
        resources[resourceId] = {
            amount: definition.defaultAmount,
            max: definition.defaultMax
        };
    }

    return resources;
}

export function createNewSave() {
    return {
        version: SAVE_VERSION,
        status: {
            essenceHindranceRevealed: false,
            condensationHindranceRevealed: false,
            movementImpairmentRevealed: false,
            workImpairmentRevealed: false,
            hardOfHearingRevealed: false,
            blindnessRevealed: false,
            bleedingRevealed: false
        },
        unlocks: {
            essenceCondensation: false,
            purge: false,
            exploration: false,
            cultivation: false
        },
        progression: {
            triggers: {
                essenceAbsorptionStarted: false,
                firstCondensedEssence: false,
                purgeOpened: false,
                selfExamined: false,
                selfExaminationComplete: false,
                bleedingStemmed: false,
                explorationStarted: false,
                firstExplorationStep: false,
                explorationEssenceSpent: false,
                cultivationOpened: false
            },
            stats: {
                condensationAttempts: 0,
                condensationSuccesses: 0,
                condensationFailures: 0
            }
        },
        exploration: {
            active: false,
            selectedEssence: 0.5,
            carriedEssence: 0,
            x: 0,
            y: 0,
            // a material id while there is something left to gather
            visitedTiles: {},
            movementHintDismissed: false
        },
        modifiers: {
            essenceHindrance: 100,
            condensationHindrance: 20,
            explorationViewDistance: 0
        },
        resources: createDefaultResources(),
        materials: {},
        cultivationBeds: Array.from({ length: 3 }, () => ({ quality: 0, plantId: null })),
        wipingSave: true
    };
}

export let gameVariables = createNewSave();

export function setGameVariables(newGameVariables) {
    gameVariables = newGameVariables;
}

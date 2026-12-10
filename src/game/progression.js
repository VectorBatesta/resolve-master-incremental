import { RESOURCE_DEFINITIONS } from "../data/resources.js";
import { gameVariables } from "./state.js";
import { addLoreMessage } from "../ui/constructors.js";
import {
    updateButtonsDisplay,
    updateEffectsDisplay,
    updateTabsDisplay
} from "../ui/render.js";

export function triggerOnce(triggerId, condition, callback) {
    if (!gameVariables.progression.triggers[triggerId] && condition) {
        gameVariables.progression.triggers[triggerId] = true;
        callback();
    }
}

export function progressionDetection() {
    const essence = gameVariables.resources.essence.amount;
    const condensedEssence = gameVariables.resources.condensedEssence.amount;
    const condensationFailures = gameVariables.progression.stats.condensationFailures;

    triggerOnce("essenceAbsorptionStarted", essence >= 1, () => {
        addLoreMessage("You begin to absorb the essence around you.");
    });

    if (!gameVariables.status.essenceHindranceRevealed && essence >= 3) {
        gameVariables.status.essenceHindranceRevealed = true;
        addLoreMessage("You feel that accumulating essence is getting harder than it should...");
        updateEffectsDisplay();
    }

    if (!gameVariables.unlocks.essenceCondensation && essence >= 5) {
        gameVariables.unlocks.essenceCondensation = true;
        addLoreMessage("The essence within you feels dense enough to condense.");
        updateButtonsDisplay();
    }

    triggerOnce("firstCondensedEssence", condensedEssence > 0, () => {
        addLoreMessage("You force the gathered essence into a denser, more stable form.");
    });

    if (!gameVariables.status.condensationHindranceRevealed && condensationFailures > 0) {
        gameVariables.status.condensationHindranceRevealed = true;
        addLoreMessage(
            "The condensation collapses before it can stabilize. That shouldn't have happened... What or who is trying to impede you so much?"
        );
        updateEffectsDisplay();
    }

    if (!gameVariables.unlocks.purge && condensedEssence >= 3) {
        gameVariables.unlocks.purge = true;
        updateTabsDisplay();
        updateButtonsDisplay();
    }

    if (gameVariables.progression.triggers.bleedingStemmed && !gameVariables.unlocks.exploration) {
        gameVariables.unlocks.exploration = true;
        updateTabsDisplay();
    }

    for (const [resourceId, { amount, max }] of Object.entries(gameVariables.resources)) {
        if (!Number.isFinite(max) || max <= 0 || amount < max) {
            continue;
        }

        triggerOnce(`resourceLimitReached:${resourceId}:${max}`, true, () => {
            const label = RESOURCE_DEFINITIONS[resourceId]?.label ?? resourceId;
            addLoreMessage(`Your ${label} can grow no further until you break through its current limit.`);
        });
    }
}

export function purgeTabOpened() {
    triggerOnce("purgeOpened", true, () => {
        addLoreMessage("It's time to sever thy affliction.");
    });
}

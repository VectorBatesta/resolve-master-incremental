import { getMaterialName } from "../data/materials.js";
import { EXPLORATION_ESSENCE_STEP, RESOURCE_DEFINITIONS } from "../data/resources.js";
import {
    SELF_EXAMINATION_CURSE_IDS,
    STATUS_EFFECT_DEFINITIONS
} from "../data/statusEffects.js";
import { gameVariables } from "../game/state.js";
import { isDebugMode } from "../systems/debug.js";

const MAX_BED_QUALITY = 5;
const DEBUG_CULTIVATION_BEDS = [
    { quality: 1, plantId: "mendingRoot" },
    { quality: 3, plantId: "breathroot" },
    { quality: 5, plantId: "stillbloom" }
];

export function updateResourcesDisplay() {
    const resourceLists = document.getElementsByClassName("resourceList");

    for (const [resourceId, resource] of Object.entries(gameVariables.resources)) {
        const definition = RESOURCE_DEFINITIONS[resourceId];
        const label = definition?.label || resourceId;
        const decimals = definition?.decimals ?? 2;

        for (const resourceList of resourceLists) {
            let listItem = Array.from(resourceList.children).find(
                (child) => child.dataset.resourceId === resourceId
            );

            if (resource.amount <= 0) {
                if (listItem) {
                    listItem.remove();
                }
                continue;
            }

            if (!listItem) {
                listItem = document.createElement("li");
                listItem.classList.add("resource", resourceId);
                listItem.dataset.resourceId = resourceId;
                resourceList.appendChild(listItem);
            }

            listItem.textContent =
                label.toUpperCase() + ": " + resource.amount.toFixed(decimals);
        }
    }
}

export function updateEffectsDisplay() {
    const statuses = document.getElementsByClassName("status");
    const cultivationUnlocked = gameVariables.unlocks.cultivation;

    for (const status of statuses) {
        const definition = STATUS_EFFECT_DEFINITIONS[status.dataset.effectId];

        if (!definition) {
            continue;
        }

        const critical = definition.isCritical
            ? definition.isCritical(gameVariables)
            : Boolean(definition.critical);
        status.classList.toggle("criticalCurse", critical);
        status.classList.toggle("cultivationDetails", cultivationUnlocked);

        const isPurgeList = status.parentElement.classList.contains("purgeStatusList");
        const visibleByDiscovery = definition.isVisible
            ? definition.isVisible(gameVariables)
            : true;
        const visible = isPurgeList
            ? gameVariables.progression.triggers.selfExamined && visibleByDiscovery
            : visibleByDiscovery;

        status.style.display = visible ? "flex" : "none";

        if (!visible) {
            continue;
        }

        const detailTexts = definition.getDetailTexts(gameVariables);
        if (cultivationUnlocked && definition.getCultivationDetail) {
            detailTexts.push(definition.getCultivationDetail(gameVariables));
        }

        const detailElements = status.getElementsByClassName("effect_detail_text");

        for (let i = 0; i < detailElements.length; i++) {
            updateEffectDetail(detailElements[i], detailTexts[i]);
        }
    }

    updateCurseVignette();
}

function updateEffectDetail(element, detail) {
    const hasValue = typeof detail === "object";
    element.hidden = detail === undefined;
    element.classList.toggle("debuffDetail", hasValue);

    if (!hasValue) {
        const text = detail ?? "";
        if (element.textContent !== text) {
            element.textContent = text;
        }
        return;
    }

    const { label, value, suffix = "" } = detail;
    if (element.textContent !== label + value + suffix) {
        const valueElement = document.createElement("strong");
        valueElement.textContent = value;
        element.replaceChildren(label, valueElement, suffix);
    }
}

export function flashStatusEffect(effectId) {
    const status = document.querySelector(
        `.purgeStatusList .status[data-effect-id="${effectId}"]`
    );

    if (!status) {
        return;
    }

    status.classList.remove("curseRevealFlash");
    void status.offsetWidth;
    status.classList.add("curseRevealFlash");

    setTimeout(() => {
        status.classList.remove("curseRevealFlash");
    }, 1000);
}

export function flashButtonCost(buttonId) {
    const button = document.getElementById(buttonId);

    if (!button) {
        return;
    }

    const cost = button.querySelector(".costButton_cost");

    if (!cost) {
        return;
    }

    cost.classList.remove("costInsufficientFlash");
    void cost.offsetWidth;
    cost.classList.add("costInsufficientFlash");

    setTimeout(() => {
        cost.classList.remove("costInsufficientFlash");
    }, 650);
}

export function updateCurseVignette() {
    if (gameVariables.progression.triggers.bleedingStemmed) {
        document.documentElement.style.setProperty(
            "--curse-vignette-strength",
            "0"
        );
        return;
    }

    let revealedCurses = 0;

    for (const curseId of SELF_EXAMINATION_CURSE_IDS) {
        const definition = STATUS_EFFECT_DEFINITIONS[curseId];

        if (gameVariables.status[definition.revealStatusKey]) {
            revealedCurses += 1;
        }
    }

    const strength = Math.min(0.6, revealedCurses * 0.12);
    document.documentElement.style.setProperty(
        "--curse-vignette-strength",
        strength.toFixed(2)
    );
}

export function updateButtonsDisplay() {
    const condenseEssenceButton = document.getElementById("btn_condenseEssence");
    const examineSelfButton = document.getElementById("btn_examineSelf");
    const stemBleedingButton = document.getElementById("btn_stemBleeding");

    if (condenseEssenceButton) {
        condenseEssenceButton.classList.toggle(
            "_visible",
            gameVariables.unlocks.essenceCondensation
        );
    }

    if (examineSelfButton) {
        examineSelfButton.classList.toggle(
            "_visible",
            gameVariables.unlocks.purge &&
            !gameVariables.progression.triggers.selfExamined
        );
    }

    if (stemBleedingButton) {
        stemBleedingButton.classList.toggle(
            "_visible",
            gameVariables.status.bleedingRevealed &&
            !gameVariables.progression.triggers.bleedingStemmed
        );
    }

}

export function canOpenCultivation() {
    return !gameVariables.exploration.active && (gameVariables.unlocks.cultivation || isDebugMode());
}

export function updateTabsDisplay() {
    const coreTabButton = document.getElementById("tabButton_core");
    const purgeTabButton = document.getElementById("tabButton_purge");
    const exploreTabButton = document.getElementById("tabButton_explore");
    const cultivationTabButton = document.getElementById("tabButton_cultivation");

    const tabsVisible = !gameVariables.exploration.active;

    if (coreTabButton) {
        coreTabButton.classList.toggle("_visible", tabsVisible);
    }

    if (purgeTabButton) {
        purgeTabButton.classList.toggle("_visible", gameVariables.unlocks.purge && tabsVisible);
    }

    if (exploreTabButton) {
        exploreTabButton.classList.toggle(
            "_visible",
            gameVariables.unlocks.exploration && tabsVisible
        );
    }

    if (cultivationTabButton) {
        cultivationTabButton.classList.toggle("_visible", canOpenCultivation());
    }
}

export function updateCultivationDisplay() {
    const container = document.getElementById("cultivationBeds");
    const template = document.getElementById("cultivationBedTemplate");
    const beds = isDebugMode() ? DEBUG_CULTIVATION_BEDS : gameVariables.cultivationBeds;

    container.replaceChildren();

    for (const bed of beds) {
        const card = template.content.cloneNode(true);
        const quality = Math.max(0, Math.min(MAX_BED_QUALITY, Math.round(bed.quality)));
        const stars = card.querySelector(".cultivationBedStars");
        stars.setAttribute("aria-label", `Soil quality: ${quality} of ${MAX_BED_QUALITY}`);
        card.querySelector(".cultivationBedFilledStars").textContent = "⭐".repeat(quality);
        card.querySelector(".cultivationBedEmptyStars").textContent = "☆".repeat(MAX_BED_QUALITY - quality);
        card.querySelector(".cultivationBedPlant").textContent = getMaterialName(bed.plantId) ?? "Empty bed";

        container.appendChild(card);
    }
}

export function updateExplorationDisplay() {
    const preparation = document.getElementById("explorationPreparation");
    const explorationView = document.getElementById("explorationView");
    const selectedAmount = document.getElementById("explorationEssenceAmount");
    const fuel = document.getElementById("explorationFuel");
    const hint = document.getElementById("movementHint");
    const gatherHint = document.getElementById("gatherHint");
    const available = gameVariables.resources.condensedEssence.amount;
    const exploration = gameVariables.exploration;

    const selection = Math.min(exploration.selectedEssence, available);
    exploration.selectedEssence = Math.floor(selection / EXPLORATION_ESSENCE_STEP) * EXPLORATION_ESSENCE_STEP;

    if (selectedAmount) {
        selectedAmount.textContent = gameVariables.exploration.selectedEssence.toFixed(1);
    }

    if (fuel) {
        fuel.textContent =
            "Solidified Essence: " + gameVariables.exploration.carriedEssence.toFixed(1);
    }

    if (hint) {
        hint.classList.toggle(
            "_faded",
            gameVariables.exploration.movementHintDismissed
        );
    }

    if (gatherHint) {
        const { active, x, y, visitedTiles } = exploration;
        const materialName = active && getMaterialName(visitedTiles[`${x},${y}`]);
        gatherHint.hidden = !materialName;
        gatherHint.textContent = materialName ? `Press Z or Space to gather ${materialName}` : "";
    }

    if (preparation) {
        preparation.style.display = gameVariables.exploration.active ? "none" : "flex";
    }

    if (explorationView) {
        explorationView.style.display = gameVariables.exploration.active ? "flex" : "none";
    }
}

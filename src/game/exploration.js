import { GATHERABLE_MATERIAL_IDS, MATERIAL_DEFINITIONS, getMaterialName } from "../data/materials.js";
import {
    EXPLORATION_ESSENCE_STEP as ESSENCE_STEP,
    EXPLORATION_MOVEMENT_COST as MOVEMENT_COST
} from "../data/resources.js";
import { gameVariables } from "./state.js";
import { triggerOnce } from "./progression.js";
import { addLoreMessage } from "../ui/constructors.js";
import {
    updateExplorationDisplay,
    updateEffectsDisplay,
    updateResourcesDisplay,
    updateTabsDisplay
} from "../ui/render.js";

const CAMERA_FOLLOW_DISTANCE = 2;
const DISCOVERY_CHANCE = 1 / 5;

const MOVEMENT_KEYS = {
    arrowup: [0, -1],
    w: [0, -1],
    arrowdown: [0, 1],
    s: [0, 1],
    arrowleft: [-1, 0],
    a: [-1, 0],
    arrowright: [1, 0],
    d: [1, 0]
};

const camera = { x: 0, y: 0 };

function setMapCoordinates(element, x, y) {
    element.style.setProperty("--map-x", x);
    element.style.setProperty("--map-y", y);
}

function revealTile(x, y, unvisited = false) {
    const tile = document.createElement("div");
    tile.className = "explorationTile";
    tile.classList.toggle("unvisitedTile", unvisited);
    setMapCoordinates(tile, x, y);
    document.getElementById("explorationTerrain").appendChild(tile);
}

function rollGatherableMaterial() {
    const index = Math.floor(Math.random() * GATHERABLE_MATERIAL_IDS.length);
    return GATHERABLE_MATERIAL_IDS[index];
}

function updateNearbyTiles() {
    const terrain = document.getElementById("explorationTerrain");
    const { x, y, visitedTiles } = gameVariables.exploration;
    const distance = gameVariables.modifiers.explorationViewDistance;

    for (const tile of terrain.querySelectorAll(".unvisitedTile")) {
        tile.remove();
    }

    for (let tileY = y - distance; tileY <= y + distance; tileY++) {
        for (let tileX = x - distance; tileX <= x + distance; tileX++) {
            if (!Object.hasOwn(visitedTiles, `${tileX},${tileY}`)) {
                revealTile(tileX, tileY, true);
            }
        }
    }
}

function updateMapPosition(centerCamera = false) {
    const terrain = document.getElementById("explorationTerrain");
    const player = document.getElementById("explorationPlayer");
    const { x, y } = gameVariables.exploration;
    const distance = centerCamera ? 0 : CAMERA_FOLLOW_DISTANCE;

    camera.x = Math.min(x + distance, Math.max(camera.x, x - distance));
    camera.y = Math.min(y + distance, Math.max(camera.y, y - distance));

    terrain.classList.toggle("explorationMoving", !centerCamera);
    setMapCoordinates(terrain, -camera.x, -camera.y);
    setMapCoordinates(player, x, y);
}

function renderExplorationMap() {
    const terrain = document.getElementById("explorationTerrain");
    const player = document.getElementById("explorationPlayer");
    const { x, y, visitedTiles } = gameVariables.exploration;

    visitedTiles["0,0"] ??= false;
    visitedTiles[`${x},${y}`] ??= false;

    terrain.replaceChildren(player);

    for (const [coordinates, discovery] of Object.entries(visitedTiles)) {
        if (discovery === true) {
            visitedTiles[coordinates] = rollGatherableMaterial();
        }

        const [tileX, tileY] = coordinates.split(",").map(Number);
        revealTile(tileX, tileY);
    }

    updateNearbyTiles();
    updateMapPosition(true);
}

function dismissMovementHint() {
    const hint = document.getElementById("movementHint");

    gameVariables.exploration.movementHintDismissed = true;

    if (hint) {
        hint.classList.add("_faded");
    }
}

function endExploration() {
    gameVariables.exploration.active = false;
    gameVariables.exploration.carriedEssence = 0;

    document.getElementById("gameScreen")?.classList.remove("explorationActive");

    updateExplorationDisplay();
    updateTabsDisplay();
}

function movePlayer(dx, dy) {
    const exploration = gameVariables.exploration;

    if (exploration.carriedEssence < MOVEMENT_COST) {
        endExploration();
        return;
    }

    exploration.carriedEssence -= MOVEMENT_COST;
    exploration.x += dx;
    exploration.y += dy;

    triggerOnce("firstExplorationStep", true, () => {
        addLoreMessage("seems like you can move through this way, somehow. but it's very costly for the mind...");
    });

    const { x, y, visitedTiles } = exploration;
    const coordinates = `${x},${y}`;
    if (!Object.hasOwn(visitedTiles, coordinates)) {
        const foundSomething = Math.random() < DISCOVERY_CHANCE;
        visitedTiles[coordinates] = foundSomething ? rollGatherableMaterial() : false;
        revealTile(x, y);

        if (foundSomething) {
            addLoreMessage("Your hand brushes against something.");
        }
    }

    if (exploration.carriedEssence < MOVEMENT_COST) {
        addLoreMessage("this method of moving is too costly for the mind... you can only waste essence, but maybe you can get something useful out of it...?");
    }

    dismissMovementHint();
    updateNearbyTiles();
    updateMapPosition();
    updateExplorationDisplay();
}

function interactWithTile() {
    const { x, y, visitedTiles } = gameVariables.exploration;
    const coordinates = `${x},${y}`;
    const materialId = visitedTiles[coordinates];
    const materialName = getMaterialName(materialId);

    if (!materialName) {
        return;
    }

    visitedTiles[coordinates] = false;
    const { materials, unlocks } = gameVariables;
    materials[materialId] = (materials[materialId] ?? 0) + 1;
    addLoreMessage(`You gather ${materialName}.`);

    if (!unlocks.cultivation && Object.hasOwn(MATERIAL_DEFINITIONS.cultivation, materialId)) {
        unlocks.cultivation = true;
        addLoreMessage("maybe there's something you can do to make yourself... better");
        updateEffectsDisplay();
        updateTabsDisplay();
    }

    updateExplorationDisplay();
}

function handleExplorationInput(event) {
    const explorationTab = document.getElementById("tab3");
    const activeElement = document.activeElement;

    if (!gameVariables.exploration.active || !explorationTab?.classList.contains("_visible")) {
        return;
    }

    if (
        activeElement?.tagName === "INPUT" ||
        activeElement?.tagName === "TEXTAREA" ||
        activeElement?.isContentEditable
    ) {
        return;
    }

    const key = event.key.toLowerCase();
    if (key === "z" || key === " ") {
        event.preventDefault();
        if (!event.repeat) {
            interactWithTile();
        }
        return;
    }

    if (!Object.hasOwn(MOVEMENT_KEYS, key)) {
        return;
    }

    event.preventDefault();
    movePlayer(...MOVEMENT_KEYS[key]);
}

export function changeExplorationEssence(direction) {
    if (gameVariables.exploration.active) {
        return;
    }

    const exploration = gameVariables.exploration;
    exploration.selectedEssence = Math.max(0, exploration.selectedEssence + direction * ESSENCE_STEP);

    updateExplorationDisplay();
}

export function startExploration() {
    const exploration = gameVariables.exploration;
    if (exploration.active) {
        return;
    }

    const condensedEssence = gameVariables.resources.condensedEssence;
    const selectedEssence = exploration.selectedEssence;
    const selection = document.getElementById("explorationEssenceSelection");

    if (selectedEssence < MOVEMENT_COST || condensedEssence.amount < selectedEssence) {
        if (selection) {
            selection.classList.remove("selectionInsufficientFlash");
            void selection.offsetWidth;
            selection.classList.add("selectionInsufficientFlash");
        }
        return;
    }

    condensedEssence.amount -= selectedEssence;
    exploration.active = true;
    exploration.carriedEssence = selectedEssence;
    exploration.x = 0;
    exploration.y = 0;
    exploration.visitedTiles = {};
    exploration.movementHintDismissed = false;

    triggerOnce("explorationStarted", true, () => {
        addLoreMessage("you transpose yourself into a random part of the world, only mind and not body");
    });

    document.getElementById("gameScreen")?.classList.add("explorationActive");

    updateResourcesDisplay();
    updateExplorationDisplay();
    updateTabsDisplay();
    renderExplorationMap();
}

export function initializeExploration() {
    const decreaseButton = document.getElementById("explorationEssenceDecrease");
    const increaseButton = document.getElementById("explorationEssenceIncrease");
    const exploreButton = document.getElementById("btn_startExploration");
    const hint = document.getElementById("movementHint");

    decreaseButton?.addEventListener("click", () => changeExplorationEssence(-1));
    increaseButton?.addEventListener("click", () => changeExplorationEssence(1));
    exploreButton?.addEventListener("click", startExploration);

    if (gameVariables.exploration.active) {
        document.getElementById("gameScreen")?.classList.add("explorationActive");
    }

    if (gameVariables.exploration.movementHintDismissed && hint) {
        hint.classList.add("_faded");
    }

    if (gameVariables.exploration.active) {
        renderExplorationMap();
    }

    updateExplorationDisplay();
    window.addEventListener("keydown", handleExplorationInput);
}

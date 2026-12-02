import { gameVariables } from "./state.js";
import { addLoreMessage } from "../ui/constructors.js";
import {
    updateExplorationDisplay,
    updateResourcesDisplay,
    updateTabsDisplay
} from "../ui/render.js";

const CAMERA_FOLLOW_DISTANCE = 2;
const ESSENCE_STEP = 0.5;
const MOVEMENT_COST = 0.5;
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

function revealTile(x, y) {
    const tile = document.createElement("div");
    tile.className = "explorationTile";
    setMapCoordinates(tile, x, y);
    document.getElementById("explorationTerrain").appendChild(tile);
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

    for (const coordinates of Object.keys(visitedTiles)) {
        const [tileX, tileY] = coordinates.split(",").map(Number);
        revealTile(tileX, tileY);
    }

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

    const { x, y, visitedTiles } = exploration;
    const coordinates = `${x},${y}`;
    if (!Object.hasOwn(visitedTiles, coordinates)) {
        const foundSomething = Math.random() < DISCOVERY_CHANCE;
        visitedTiles[coordinates] = foundSomething;
        revealTile(x, y);

        if (foundSomething) {
            addLoreMessage("Your hand brushes against something.");
        }
    }

    dismissMovementHint();
    updateMapPosition();
    updateExplorationDisplay();
}

function interactWithTile() {
    const { x, y, visitedTiles } = gameVariables.exploration;
    const coordinates = `${x},${y}`;

    if (visitedTiles[coordinates]) {
        visitedTiles[coordinates] = false;
        addLoreMessage("You feel its shape, but cannot tell what it is.");
    }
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

    const available = gameVariables.resources.condensedEssence.amount;
    const nextAmount = gameVariables.exploration.selectedEssence + direction * ESSENCE_STEP;

    gameVariables.exploration.selectedEssence = Math.max(
        0,
        Math.min(available, Math.round(nextAmount * 2) / 2)
    );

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

    updateExplorationDisplay();

    if (gameVariables.exploration.active) {
        renderExplorationMap();
    }

    window.addEventListener("keydown", handleExplorationInput);
}

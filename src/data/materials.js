export const MATERIAL_DEFINITIONS = {
    exploration: {
        sticks: "Sticks",
        pebbles: "Pebbles",
        weirdRoots: "Weird Roots",
        treeBark: "Tree Bark"
    },
    cultivation: {
        aridMoss: "Arid Moss",
        muck: "Muck",
        floatingDew: "Floating Dew",
        stinkyPollen: "Stinky Pollen",
        mendingRoot: "Mending Root",
        breathroot: "Breathroot",
        stillbloom: "Stillbloom"
    }
};

export const GATHERABLE_MATERIAL_IDS = [
    ...Object.keys(MATERIAL_DEFINITIONS.exploration),
    "aridMoss",
    "muck",
    "floatingDew",
    "stinkyPollen"
];

export function getMaterialName(materialId) {
    if (Object.hasOwn(MATERIAL_DEFINITIONS.exploration, materialId)) {
        return MATERIAL_DEFINITIONS.exploration[materialId];
    }
    if (Object.hasOwn(MATERIAL_DEFINITIONS.cultivation, materialId)) {
        return MATERIAL_DEFINITIONS.cultivation[materialId];
    }
}

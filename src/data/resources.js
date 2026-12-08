export const EXPLORATION_ESSENCE_STEP = 0.5;
export const EXPLORATION_MOVEMENT_COST = 0.5;

export const RESOURCE_DEFINITIONS = {
    essence: {
        label: "Essence",
        defaultAmount: 0,
        defaultMax: 10,
        decimals: 2,
        absorption: {
            baseGain: 1,
            hindrancePerEssence: 1.7
        },
        condensation: {
            cost: 5,
            output: 0.5,
            outputAfterBleeding: 0.6,
            guaranteedUntil: 1
        }
    },
    condensedEssence: {
        label: "Condensed Essence",
        defaultAmount: 0,
        defaultMax: 10,
        decimals: 2
    }
};

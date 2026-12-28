export const calmScreen = { shake: 0, edge: 0, white: 0, goldPop: 0 };
/** 아무도 없는 무대. 씬은 필요한 칸만 덮어쓴다. */
export const emptyFrame = (scenery) => ({
    time: 0, distance: 0, scenery, crowd: [], flock: [], plane: null, enemies: [], projectiles: [], orbs: [], balloon: null, boons: [], fx: [], screen: calmScreen, wind: 0, rush: 0, dim: 0, swarm: 0, actor: null,
});

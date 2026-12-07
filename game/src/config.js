// config.js - fixed stage geometry and palette for The Lighthouse Keeper's Last Watch.
// Every number here is a constant: the stage never reads the clock or a random
// source, so two runs of the same build paint the same frames.

export const STAGE_WIDTH = 960;
export const STAGE_HEIGHT = 540;
export const FLOOR_Y = 452;
export const WALK_SPEED = 3.25;
export const WORLD_SEED = 20261206;

export const PALETTE = {
  skyTop: "#1d2a4a",
  skyLow: "#3d5a7a",
  seaDeep: "#17384f",
  seaFoam: "#cfe6ef",
  cliff: "#4a3b32",
  towerStone: "#8a7f72",
  towerShade: "#6d6257",
  woodDark: "#4c3421",
  woodLight: "#7a5a36",
  brass: "#d9a441",
  brassDark: "#9a742a",
  lampGlow: "#ffd97a",
  lampCore: "#fff3c4",
  coatRed: "#a33327",
  coatShade: "#7c261d",
  skinTone: "#e8b58c",
  hairDark: "#2e2018",
  npcCoat: "#2f5d50",
  npcShade: "#23463c",
  paper: "#f2e4bd",
  ink: "#241a12",
};

export const TITLE_TEXT = "The Lighthouse Keeper's Last Watch";
export const SUBTITLE_TEXT = "A point-and-click adventure in one stormy room";
export const BEAM_SWEEP_FRAMES = 240;
export const OPENING_HINT = "Click a glowing hotspot, or pick an inventory item and use it somewhere.";

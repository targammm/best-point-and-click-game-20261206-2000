// main.js - boots the game: owns the canvas loop, walks Mara toward the
// hotspot she was sent to, fires its story beat when she arrives, keeps the
// dialogue bar, hint line and inventory strip in step with the story state,
// and offers deterministic screenshot presets through the ?shot= parameter.

import { STAGE_HEIGHT, STAGE_WIDTH, WALK_SPEED, WORLD_SEED } from "./config.js";
import { buildFoamField, buildRainField, buildStarField, buildWaveField } from "./random.js";
import { createStoryState, ITEM_CAN_FULL, ITEM_KIT, ITEM_WICK } from "./story.js";
import { HOTSPOTS, activateHotspot, hotspotAt } from "./hotspots.js";
import { handleInventoryClick, renderInventoryStrip } from "./inventory.js";
import { paintRoom } from "./paint.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const dialogueEl = document.getElementById("dialogue");
const speakerEl = document.getElementById("speaker");
const hintEl = document.getElementById("hint");
const inventoryEl = document.getElementById("inventory");
const cursorEl = document.getElementById("cursor-label");

const state = createStoryState();
const view = {
  width: STAGE_WIDTH,
  height: STAGE_HEIGHT,
  frame: 0,
  state,
  hotspots: HOTSPOTS,
  hover: null,
  walking: false,
  stars: buildStarField(WORLD_SEED, 90, STAGE_WIDTH, 220),
  rain: buildRainField(WORLD_SEED, 70, 250, 210),
  foam: buildFoamField(WORLD_SEED, 26, 250),
  waves: buildWaveField(WORLD_SEED, 14, 250),
};

let pendingHotspot = null;
let lastDialogueText = "";

function applyShotPreset() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (shot === "chest") {
    state.flags.metTomas = true;
    state.flags.talkedCount = 3;
    state.flags.askedAboutStorm = true;
    state.flags.askedAboutLamp = true;
    state.flags.promisedToLight = true;
    state.flags.chestOpened = true;
    state.inventory.push(ITEM_WICK);
    state.maraX = 320;
    state.dialogue = {
      speaker: "Mara",
      text: "The brass key turns! Inside, wrapped in sailcloth: one dry wick, smelling of cedar.",
    };
    state.hint = "You have the Dry Wick. Fill the Empty Oil Can at the Oil Drum.";
  } else if (shot === "primed") {
    state.flags.metTomas = true;
    state.flags.talkedCount = 3;
    state.flags.askedAboutStorm = true;
    state.flags.askedAboutLamp = true;
    state.flags.promisedToLight = true;
    state.flags.chestOpened = true;
    state.flags.canFilled = true;
    state.flags.kitPrimed = true;
    state.inventory = state.inventory.filter((item) => item !== "oil-can-empty");
    state.inventory.push(ITEM_KIT);
    state.selectedItem = ITEM_KIT;
    state.maraX = 520;
    state.dialogue = {
      speaker: "Mara",
      text: "The wick drinks deep from the full can. Wick, oil and brass collar together: a primed lamp kit, ready for the burner.",
    };
    state.hint = "Use the Primed Lamp Kit on the Brass Lamp.";
  } else if (shot === "lit") {
    state.flags.metTomas = true;
    state.flags.talkedCount = 4;
    state.flags.askedAboutStorm = true;
    state.flags.askedAboutLamp = true;
    state.flags.promisedToLight = true;
    state.flags.chestOpened = true;
    state.flags.canFilled = true;
    state.flags.kitPrimed = true;
    state.flags.lampLit = true;
    state.flags.endingSeen = true;
    state.finished = true;
    state.inventory = [];
    state.maraX = 520;
    state.dialogue = {
      speaker: "Tomas",
      text: "Look at her burn! You kept every promise tonight, keeper. The channel is ours again. THE END - the light holds until dawn.",
    };
    state.hint = "The light is lit. Press R to play the night again.";
  }
}

function syncPanels() {
  if (state.dialogue.text !== lastDialogueText) {
    lastDialogueText = state.dialogue.text;
    speakerEl.textContent = state.dialogue.speaker;
    dialogueEl.textContent = state.dialogue.text;
    hintEl.textContent = state.hint;
    renderInventoryStrip(state, inventoryEl);
  }
}

function stepWalk() {
  const dx = state.maraTargetX - state.maraX;
  if (Math.abs(dx) <= WALK_SPEED) {
    state.maraX = state.maraTargetX;
    view.walking = false;
    if (pendingHotspot) {
      const spot = pendingHotspot;
      pendingHotspot = null;
      activateHotspot(state, spot);
      renderInventoryStrip(state, inventoryEl);
    }
    return;
  }
  view.walking = true;
  state.facing = dx > 0 ? 1 : -1;
  state.maraX += Math.sign(dx) * WALK_SPEED;
}

function frameLoop() {
  view.frame += 1;
  stepWalk();
  paintRoom(ctx, view);
  syncPanels();
  window.requestAnimationFrame(frameLoop);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT,
  };
}

canvas.addEventListener("mousemove", (event) => {
  const point = canvasPoint(event);
  view.hover = hotspotAt(HOTSPOTS, point.x, point.y);
  if (view.hover) {
    cursorEl.textContent = state.selectedItem ? "Use on: " + view.hover.label : view.hover.label;
    canvas.style.cursor = "pointer";
  } else {
    cursorEl.textContent = state.selectedItem ? "Carrying an item - click a hotspot to use it" : "Look around the lamp room";
    canvas.style.cursor = "default";
  }
});

canvas.addEventListener("click", (event) => {
  const point = canvasPoint(event);
  const spot = hotspotAt(HOTSPOTS, point.x, point.y);
  if (!spot) {
    state.maraTargetX = Math.max(60, Math.min(900, point.x));
    pendingHotspot = null;
    return;
  }
  state.maraTargetX = spot.standX;
  pendingHotspot = spot;
});

inventoryEl.addEventListener("click", (event) => {
  const slot = event.target.closest("[data-item]");
  if (!slot) {
    return;
  }
  handleInventoryClick(state, slot.dataset.item);
  renderInventoryStrip(state, inventoryEl);
  lastDialogueText = "";
  syncPanels();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    state.selectedItem = null;
    renderInventoryStrip(state, inventoryEl);
  }
  if (event.key === "r" || event.key === "R") {
    window.location.search = "";
  }
  if (event.key === "h" || event.key === "H") {
    state.dialogue = { speaker: "Keeper's Log", text: state.hint };
    lastDialogueText = "";
    syncPanels();
  }
});

applyShotPreset();
renderInventoryStrip(state, inventoryEl);
syncPanels();
window.requestAnimationFrame(frameLoop);

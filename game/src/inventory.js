// inventory.js - the inventory strip under the stage: it renders what Mara
// carries, tracks the selected item, and knows the one honest combination in
// the game (a dry wick drinking from a full oil can becomes the primed kit).

import { ITEM_CAN_FULL, ITEM_KIT, ITEM_WICK, ITEM_DEFS, maraExamineItem } from "./story.js";

export function renderInventoryStrip(state, container) {
  container.innerHTML = "";
  const label = document.createElement("span");
  label.className = "inv-label";
  label.textContent = "INVENTORY";
  container.appendChild(label);
  for (const itemId of state.inventory) {
    const def = ITEM_DEFS[itemId];
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "inv-slot" + (state.selectedItem === itemId ? " selected" : "");
    slot.dataset.item = itemId;
    const glyph = document.createElement("span");
    glyph.className = "inv-glyph";
    glyph.style.background = def.tint;
    glyph.textContent = def.glyph;
    const name = document.createElement("span");
    name.className = "inv-name";
    name.textContent = def.name;
    slot.appendChild(glyph);
    slot.appendChild(name);
    container.appendChild(slot);
  }
  if (state.inventory.length === 0) {
    const empty = document.createElement("span");
    empty.className = "inv-empty";
    empty.textContent = "Empty - the light is lit and the night is saved.";
    container.appendChild(empty);
  }
}

export function tryCombineItems(state, firstId, secondId) {
  const pair = [firstId, secondId].sort().join("+");
  if (pair === [ITEM_CAN_FULL, ITEM_WICK].sort().join("+")) {
    state.flags.kitPrimed = true;
    state.inventory = state.inventory.filter((item) => item !== ITEM_CAN_FULL && item !== ITEM_WICK);
    state.inventory.push(ITEM_KIT);
    state.selectedItem = ITEM_KIT;
    state.dialogue = {
      speaker: "Mara",
      text: "The wick drinks deep from the full can. Wick, oil and brass collar together: a primed lamp kit, ready for the burner.",
    };
    state.hint = "Use the Primed Lamp Kit on the Brass Lamp.";
    return true;
  }
  state.dialogue = {
    speaker: "Mara",
    text: "Those two gain nothing from each other. The lamp wants a wick that has drunk its oil.",
  };
  return false;
}

export function handleInventoryClick(state, itemId) {
  if (state.selectedItem === null) {
    state.selectedItem = itemId;
    const def = ITEM_DEFS[itemId];
    state.dialogue = { speaker: "Mara", text: "In hand: " + def.name + ". Now - where does it belong?" };
    return;
  }
  if (state.selectedItem === itemId) {
    state.selectedItem = null;
    state.dialogue = { speaker: "Mara", text: maraExamineItem(itemId) };
    return;
  }
  tryCombineItems(state, state.selectedItem, itemId);
}

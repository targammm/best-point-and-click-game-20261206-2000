// hotspots.js - the usable places in the lamp room. Each hotspot knows where
// it glows, where Mara stands to use it, and what the story does when it is
// clicked bare-handed or with the selected inventory item. Wrong uses answer
// with a line of dialogue instead of failing silently.

import {
  ITEM_CAN_EMPTY,
  ITEM_CAN_FULL,
  ITEM_KEY,
  ITEM_KIT,
  ITEM_WICK,
  endingSummary,
  tomasTalkLine,
} from "./story.js";

export const HOTSPOTS = [
  {
    id: "lamp",
    label: "Brass Lamp",
    x: 618, y: 92, w: 150, h: 170,
    standX: 560,
  },
  {
    id: "chest",
    label: "Supply Chest",
    x: 96, y: 330, w: 170, h: 104,
    standX: 300,
  },
  {
    id: "tomas",
    label: "Tomas the Boatman",
    x: 330, y: 238, w: 92, h: 214,
    standX: 452,
  },
  {
    id: "drum",
    label: "Oil Drum",
    x: 806, y: 330, w: 96, h: 118,
    standX: 760,
  },
  {
    id: "window",
    label: "Storm Window",
    x: 60, y: 70, w: 250, h: 210,
    standX: 220,
  },
];

export function hotspotAt(hotspots, x, y) {
  for (const spot of hotspots) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

function useLamp(state) {
  const f = state.flags;
  if (state.selectedItem === ITEM_KIT && !f.lampLit) {
    f.lampLit = true;
    f.endingSeen = true;
    state.finished = true;
    state.inventory = state.inventory.filter((item) => item !== ITEM_KIT);
    state.selectedItem = null;
    say(state, "Tomas", endingSummary(state).join(" "));
    state.hint = "The light is lit. Click Tomas to hear him off, or press R to play the night again.";
    return;
  }
  if (f.lampLit) {
    say(state, "Mara", "She burns steady and bright. My work here is done.");
    return;
  }
  if (state.selectedItem === ITEM_WICK) {
    say(state, "Mara", "A dry wick alone will not catch. It needs oil first - prime it with the full can.");
    return;
  }
  if (state.selectedItem === ITEM_CAN_FULL) {
    say(state, "Mara", "Pouring oil straight in would drown the burner. The wick has to drink first.");
    return;
  }
  say(state, "Mara", "The great lamp, cold and patient. Fresh wick, soaked in oil - that is what she wants.");
}

function useChest(state) {
  const f = state.flags;
  if (f.chestOpened) {
    say(state, "Mara", "The chest stands open and empty now. The wick was its whole treasure.");
    return;
  }
  if (state.selectedItem === ITEM_KEY) {
    f.chestOpened = true;
    state.inventory.push(ITEM_WICK);
    state.selectedItem = null;
    say(state, "Mara", "The brass key turns! Inside, wrapped in sailcloth: one dry wick, smelling of cedar.");
    state.hint = "You have the Dry Wick. Fill the Empty Oil Can at the Oil Drum.";
    return;
  }
  say(state, "Mara", "Locked tight, with the keeper's mark on the lid. Something small and brass should open it.");
}

function useDrum(state) {
  const f = state.flags;
  if (state.selectedItem === ITEM_CAN_EMPTY && !f.canFilled) {
    f.canFilled = true;
    state.inventory = state.inventory.map((item) => (item === ITEM_CAN_EMPTY ? ITEM_CAN_FULL : item));
    state.selectedItem = null;
    say(state, "Mara", "The drum gives up its last good oil. The can is heavy now, and smells of winter work.");
    state.hint = "Combine the Full Oil Can with the Dry Wick in your inventory.";
    return;
  }
  if (f.canFilled) {
    say(state, "Mara", "The drum is scraped empty. Whatever the lamp needs, I am already carrying it.");
    return;
  }
  say(state, "Mara", "An oil drum, near empty. If I had a can, I could carry its last measure to the lamp.");
}

function useTomas(state) {
  if (state.selectedItem) {
    say(state, "Tomas", "Keep your tools, keeper - I only ever needed your light.");
    state.selectedItem = null;
    return;
  }
  say(state, "Tomas", tomasTalkLine(state));
  if (state.flags.promisedToLight && !state.flags.chestOpened) {
    state.hint = "Use the Brass Key on the Supply Chest.";
  }
}

export function describeHotspot(state, hotspot) {
  const seen = {
    lamp: "The great brass lamp, mirror-bright and cold.",
    chest: "A cedar supply chest with the keeper's mark burned into the lid.",
    tomas: "Tomas the boatman, soaked through, watching the dark channel.",
    drum: "The last oil drum, kept by the stairs for exactly this night.",
    window: "The storm window: rain, rocks and a black, lightless channel.",
  };
  return seen[hotspot.id] || hotspot.label;
}

function useWindow(state) {
  if (state.flags.lampLit) {
    say(state, "Mara", "Through the glass: one small boat, rowing straight and true under my beam.");
  } else {
    say(state, "Mara", "Rain on the glass, rocks below, and a dark channel. Somewhere out there, Tomas's Ana is waiting.");
  }
}

const HANDLERS = {
  lamp: useLamp,
  chest: useChest,
  tomas: useTomas,
  drum: useDrum,
  window: useWindow,
};

export function activateHotspot(state, hotspot) {
  const handler = HANDLERS[hotspot.id];
  if (handler) {
    handler(state);
  }
}

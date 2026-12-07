// story.js - the whole tale as data and state: who Mara is, what Tomas the
// boatman remembers, and how the short puzzle chain (key, wick, oil, lamp)
// moves the night toward its ending. Tomas reads the memory flags before he
// speaks, so his lines change with what the player has actually done.

export const ITEM_KEY = "brass-key";
export const ITEM_CAN_EMPTY = "oil-can-empty";
export const ITEM_WICK = "dry-wick";
export const ITEM_CAN_FULL = "oil-can-full";
export const ITEM_KIT = "primed-lamp-kit";

export const ITEM_DEFS = {
  "brass-key": { name: "Brass Key", glyph: "KEY", tint: "#d9a441" },
  "oil-can-empty": { name: "Empty Oil Can", glyph: "CAN", tint: "#8fa3ad" },
  "dry-wick": { name: "Dry Wick", glyph: "WICK", tint: "#f2e4bd" },
  "oil-can-full": { name: "Full Oil Can", glyph: "OIL", tint: "#c98a2d" },
  "primed-lamp-kit": { name: "Primed Lamp Kit", glyph: "KIT", tint: "#ffd97a" },
};

export function createStoryState() {
  return {
    inventory: [ITEM_KEY, ITEM_CAN_EMPTY],
    selectedItem: null,
    flags: {
      metTomas: false,
      talkedCount: 0,
      askedAboutStorm: false,
      askedAboutLamp: false,
      promisedToLight: false,
      chestOpened: false,
      canFilled: false,
      kitPrimed: false,
      lampLit: false,
      endingSeen: false,
    },
    maraX: 470,
    maraTargetX: 470,
    facing: 1,
    dialogue: {
      speaker: "Tomas",
      text: "Mara! The storm took the light an hour ago. My boat leaves at midnight - if that lamp stays dark, the rocks will have us.",
    },
    hint: "Click a glowing hotspot, or pick an inventory item and use it somewhere.",
    finished: false,
  };
}

export function tomasGreeting(state) {
  const f = state.flags;
  if (f.lampLit) {
    return "Look at her burn! You kept every promise tonight, keeper. The channel is ours again.";
  }
  if (f.kitPrimed) {
    return "That kit smells of oil and hope. Fit it in the lamp, Mara - we are one spark from safe water.";
  }
  if (f.chestOpened && f.canFilled) {
    return "Wick in hand and oil in the can. Prime them together, like your mother taught you.";
  }
  if (f.chestOpened) {
    return "You opened the old chest! Now the can - the drum by the stairs still holds good oil.";
  }
  if (f.canFilled) {
    return "Can's full, I see. The chest by the window keeps a dry wick, if the key still turns.";
  }
  if (f.promisedToLight) {
    return "You promised me a light, keeper. The chest, the drum, the lamp - in that order, mind.";
  }
  return "Mara! The storm took the light an hour ago. My boat leaves at midnight - if that lamp stays dark, the rocks will have us.";
}

export function tomasTalkLine(state) {
  const f = state.flags;
  f.metTomas = true;
  f.talkedCount += 1;
  if (!f.askedAboutStorm) {
    f.askedAboutStorm = true;
    return "Worst blow in ten years. Waves over the harbour wall, and my Ana waiting across the bay with the lantern out.";
  }
  if (!f.askedAboutLamp) {
    f.askedAboutLamp = true;
    return "The lamp drinks oil and wants a fresh wick. Both are in this room - the keeper before you was tidy that way.";
  }
  if (!f.promisedToLight) {
    f.promisedToLight = true;
    return "Then light it, Mara. Key for the chest, drum for the oil, hands for the rest. I will watch the door.";
  }
  return tomasGreeting(state);
}

export function maraExamineItem(itemId) {
  const lines = {
    "brass-key": "Heavy brass, stamped with a tiny lighthouse. It has opened the same lock for forty years.",
    "oil-can-empty": "A keeper's oil can, bone dry. It rings hollow when I flick it.",
    "dry-wick": "A braided cotton wick, dry as tinder and smelling faintly of cedar.",
    "oil-can-full": "The can sloshes, full of good lamp oil. Heavy with promise.",
    "primed-lamp-kit": "Wick, oil and collar, fitted and ready. One placement from light.",
  };
  return lines[itemId] || "Nothing special - but it is mine, and tonight everything counts.";
}

export function endingSummary(state) {
  const f = state.flags;
  const lines = ["The beam swings out over the black water."];
  if (f.talkedCount >= 3) {
    lines.push("Tomas grins: 'You listened first, then acted. That is the whole job.'");
  } else {
    lines.push("Tomas nods, too relieved for speeches.");
  }
  if (f.promisedToLight) {
    lines.push("'A promise kept,' he says, and rows for home.");
  }
  lines.push("THE END - the light holds until dawn.");
  return lines;
}

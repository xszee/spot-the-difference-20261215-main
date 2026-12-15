// Level definitions for Lantern Harbor.
// Each difference knows where it sits in panel space (0..100 on both axes),
// how generous its click radius is, and the label shown when it is found.
export const LEVELS = [
  {
    name: "Level 1 · Dusk Arrival",
    sky: ["#2b2a5e", "#7a4a7e", "#e8845f"],
    sea: "#274b73",
    timeLimit: 240,
    diffs: [
      { id: "moon", x: 84, y: 14, r: 7, label: "The moon changed its face" },
      { id: "beam", x: 16, y: 30, r: 8, label: "The lighthouse beam went dark" },
      { id: "sail", x: 58, y: 62, r: 8, label: "A sail turned crimson" },
      { id: "windows", x: 36, y: 52, r: 7, label: "One cottage window went out" },
      { id: "lantern", x: 70, y: 78, r: 6, label: "A dock lantern is missing" },
      { id: "cat", x: 28, y: 84, r: 6, label: "The harbor cat wandered off" },
      { id: "gulls", x: 48, y: 18, r: 8, label: "A gull left the flock" },
      { id: "smoke", x: 37, y: 40, r: 7, label: "The chimney stopped smoking" },
      { id: "buoy", x: 90, y: 72, r: 6, label: "The buoy changed color" },
      { id: "crates", x: 8, y: 86, r: 7, label: "A crate vanished from the stack" },
    ],
  },
  {
    name: "Level 2 · Lantern Festival",
    sky: ["#1d1b4b", "#5b2a6e", "#c65d7b"],
    sea: "#1f3a5f",
    timeLimit: 210,
    diffs: [
      { id: "moon", x: 84, y: 14, r: 7, label: "The moon changed its face" },
      { id: "flag", x: 16, y: 20, r: 6, label: "The lighthouse flag is gone" },
      { id: "sail", x: 58, y: 62, r: 8, label: "A sail turned crimson" },
      { id: "roof", x: 46, y: 42, r: 7, label: "A roof was repainted teal" },
      { id: "lantern", x: 70, y: 78, r: 6, label: "A dock lantern is missing" },
      { id: "cat", x: 28, y: 84, r: 6, label: "The harbor cat wandered off" },
      { id: "stars", x: 62, y: 10, r: 8, label: "Three stars blinked out" },
      { id: "boat2", x: 78, y: 58, r: 7, label: "The little rowboat drifted away" },
      { id: "sign", x: 52, y: 80, r: 6, label: "The harbor sign lost its star" },
      { id: "buoy", x: 90, y: 72, r: 6, label: "The buoy changed color" },
      { id: "windows", x: 36, y: 52, r: 7, label: "One cottage window went out" },
      { id: "gulls", x: 48, y: 18, r: 8, label: "A gull left the flock" },
    ],
  },
  {
    name: "Level 3 · Midnight Tide",
    sky: ["#0b1026", "#23255c", "#4a4a8a"],
    sea: "#16283f",
    timeLimit: 180,
    diffs: [
      { id: "beam", x: 16, y: 30, r: 8, label: "The lighthouse beam went dark" },
      { id: "flag", x: 16, y: 20, r: 6, label: "The lighthouse flag is gone" },
      { id: "roof", x: 46, y: 42, r: 7, label: "A roof was repainted teal" },
      { id: "smoke", x: 37, y: 40, r: 7, label: "The chimney stopped smoking" },
      { id: "stars", x: 62, y: 10, r: 8, label: "Three stars blinked out" },
      { id: "boat2", x: 78, y: 58, r: 7, label: "The little rowboat drifted away" },
      { id: "sign", x: 52, y: 80, r: 6, label: "The harbor sign lost its star" },
      { id: "crates", x: 8, y: 86, r: 7, label: "A crate vanished from the stack" },
      { id: "cat", x: 28, y: 84, r: 6, label: "The harbor cat wandered off" },
      { id: "lantern", x: 70, y: 78, r: 6, label: "A dock lantern is missing" },
      { id: "sail", x: 58, y: 62, r: 8, label: "A sail turned crimson" },
      { id: "moon", x: 84, y: 14, r: 7, label: "The moon changed its face" },
    ],
  },
];

export function diffById(level, id) {
  return level.diffs.find((d) => d.id === id) || null;
}

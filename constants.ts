// The sequence of characters on the strip.
// We order them intentionally to group types, but a simple ASCII order works too.
// This string dictates the 'physical' location of each letter on the strip.
export const CHAR_STRIP = " abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?-@#$%^&*()_+=[]{}|;:'\"<>/`~";

// Map for O(1) lookup of character position
export const CHAR_TO_INDEX: Record<string, number> = {};
for (let i = 0; i < CHAR_STRIP.length; i++) {
  CHAR_TO_INDEX[CHAR_STRIP[i]] = i;
}

// Fallback index for characters not in the strip (default to space or '?')
export const DEFAULT_CHAR_INDEX = 0; // Space

// Visual Constants
export const FONT_SIZE_BASE = "text-6xl";
export const FONT_SIZE_MD = "md:text-8xl";
export const FONT_SIZE_LG = "lg:text-9xl";
export const SLOT_HEIGHT_EM = 1.5; // Height of one character slot in ems
# Product Requirements Document: Kinetic Type Slots

## 1. Project Overview
A minimalist, interactive kinetic typography web experience. The application visualizes text input as a series of mechanical, vertical scrolling slots. The design philosophy focuses on ultra-minimalism, monochromatic aesthetics, and tactile, analog-feeling motion.

## 2. Aesthetic Guidelines
*   **Style:** Ultra Minimalism / Swiss Design influence.
*   **Color Palette:** Strictly Monochromatic.
    *   Background: White (`#ffffff`) with a subtle noise/grain texture.
    *   Text: Black (`#000000`).
*   **Typography:**
    *   Font: 'Space Grotesk' (or similar geometric sans-serif/monospace).
    *   Sizing: Large, architectural scale (Responsive: 6xl to 9xl).
    *   Alignment: Perfectly centered horizontally and vertically.
*   **Texture:** A custom SVG noise filter (`PaperTexture`) overlays the entire screen to simulate a physical paper surface.

## 3. Core Functionality & Behavior

### 3.1. Input Interaction
*   **Input Field:** A styled input field is visible at the bottom of the screen.
*   **Typing State (`inputValue`):**
    *   Updates in real-time as the user types.
    *   Strictly filters input to printable ASCII characters (range 32-126).
    *   **Trigger:** Typing a character triggers a **"Flicker Effect"** on the main display at the corresponding index (if the slot exists).
*   **Display State (`displayText`):**
    *   Updates **only** when the user presses the **ENTER** key.
    *   **Trigger:** Pressing Enter triggers the **"Slot Scroll Animation"** to transition from the old string to the new string.

### 3.2. Motion Design (D3.js)

#### The Slot Unit
*   Each character lives in a `div.slot-unit` with `overflow: hidden`.
*   Inside is a vertical `div.char-strip` containing the full character set (`a-z`, `A-Z`, numbers, symbols).
*   The strip is positioned via `transform: translateY` to show the correct character.

#### Animation A: The "Update" Scroll (On Enter)
*   **Trigger:** `displayText` changes.
*   **Logic:**
    1.  Calculate vertical pixel distance between old char and new char.
    2.  Smoothly animate `translateY` over `600ms` (Ease Cubic In-Out).
    3.  **Arrival Effect:** Once the scroll lands on the new character, it performs a quick strobe/flicker to confirm the lock-in.
    4.  **Enter/Exit:**
        *   New slots (string gets longer): Expand width from 0 -> 0.7em.
        *   Removed slots (string gets shorter): Collapse width to 0.

#### Animation B: The "Typing" Flicker (On Keystroke)
*   **Trigger:** User types a key in the input field, but hasn't pressed Enter yet.
*   **Logic:**
    1.  Identify the slot index corresponding to the cursor position.
    2.  **Do not scroll** the strip yet (the letter remains the old one).
    3.  **Effect:** The currently visible character flashes (Opacity: 1 -> 0 -> 1) rapidly (~150ms total).
    4.  **Purpose:** Provides immediate mechanical feedback that the "machine" has registered input for that specific slot, building anticipation for the final Enter commit.

## 4. Technical Stack
*   **Framework:** React 19
*   **Animation Engine:** D3.js (v7+)
*   **Styling:** Tailwind CSS
*   **Language:** TypeScript

## 5. File Structure
*   `App.tsx`: Manages state separation (`inputValue` vs `displayText`) and handles input events.
*   `KineticText.tsx`: D3.js integration. Handles the DOM manipulation, enter/update/exit patterns, and specific transition logic.
*   `PaperTexture.tsx`: SVG filter component for background noise.
*   `constants.ts`: Shared configuration (font sizes, character strip sequence).

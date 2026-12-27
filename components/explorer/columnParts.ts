"use client";

// (refactor step E5, moved from ControlsColumn.tsx as it was) A phone held sideways, and how much higher the settings stand beside a wide card
import { LAND_QUERY, onMedia } from '../math/media';

// (it. 1073) a tablet, a desktop and a phone held upright, in Learning: ControlsRows.tsx (rows over the exercise). This column is what is left:
// the clock in Testing, a phone on its side, Slope & Lines where its board has its own controls
export const subscribeLand = onMedia(LAND_QUERY);

// (it. 625 / 627, Julian) Slope & Lines: Step delay and the buttons under it higher — Step delay 15px under How to
// use's row (m and b follow the Step delay); the buttons 15px under it (MathExplorer, data-band-col)
export const LINES_UP = 39;
export const CARD_UP = 29;

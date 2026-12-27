"use client";

// (refactor step E8, moved from ExplainBalloon.tsx as it was) The balloon held where it is (a tour that shows it)

export const placeHold = { on: false };
export const balloonHold = (on: boolean): void => { placeHold.on = on; };

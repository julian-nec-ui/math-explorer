"use client";

// (refactor step E9, moved from MathExplorer.tsx as it was) Which subjects stand on one wide card, and how long the board slides
import { type MathOp } from '../math/shared';

// (it. 255) the board's slide away from the controls: one slow, gentle move (ease-in-out), not a jump
export const SLIDE_MS = 1600; // (it. 258: was 1000 — Julian: still too fast)

// (it. 1030) the subjects whose board is one card, with nothing beside it (Money & Time has its switches there)
export const WIDE_CARDS = new Set<MathOp>(['placevalue', 'equalfrac', 'tenths', 'ratios', 'proportions', 'pythagoras', 'functions', 'equations', 'systems', 'volume', 'areas', 'intervals', 'unions', 'inequal', 'radicals', 'quadratic', 'algfrac', 'factoring', 'formulas', 'liketerms', 'shapes', 'waves', 'twostep', 'onestep', 'twoineq', 'simplify', 'circles', 'boxes', 'prisms', 'percents', 'pchange', 'numline', 'plane', 'angles', 'parallels', 'scaledraw', 'moves', 'powers', 'scinot', 'data', 'samples', 'scatter', 'gcflcm']);

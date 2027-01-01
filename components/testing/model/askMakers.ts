"use client";

// (it. 1145, moved out of g8Model.tsx) the makers of the subjects whose questions are made the same way — the six of grade 8, Flat Shapes, Sine &
// Cosine —, their levels, by subject and by a lesson's id (lt1 → Like terms)
import type { ProbQ, Rng } from './probModel';
import { AF_LEVELS, FC_LEVELS, FM_LEVELS, LT_LEVELS, QD_LEVELS, RD_LEVELS, makeAfQ, makeFcQ, makeFmQ, makeLtQ, makeQdQ, makeRdQ } from './g8Model';
import { SH_LEVELS, WV_LEVELS, makeShQ, makeWvQ } from './geoModel';
import { CI_LEVELS, makeCiQ } from './ciModel';
import { BX_LEVELS, makeBxQ } from './bxModel';
import { PR_LEVELS, makePrQ } from './prModel';
import { PC_LEVELS, makePcQ } from './pcModel';
import { CH_LEVELS, makeChQ } from './chModel';
import { NL_LEVELS, makeNlQ } from './nlModel';
import { PL_LEVELS, makePlQ } from './plModel';
import { AN_LEVELS, makeAnQ } from './anModel';
import { PA_LEVELS, makePaQ } from './paModel';
import { SD_LEVELS, makeSdQ } from './sdModel';
import { MO_LEVELS, makeMoQ } from './moModel';
import { PO_LEVELS, makePoQ } from './poModel';
import { SN_LEVELS, makeSnQ } from './snModel';
import { DT_LEVELS, makeDtQ } from './dtModel';
import { SM_LEVELS, makeSmQ } from './smModel';
import { SP_LEVELS, makeSpQ } from './spModel';
import { GL_LEVELS, makeGlQ } from './glModel';
import { SX_LEVELS, makeSxQ } from './sxModel';
import { TI_LEVELS, makeTiQ } from './tiModel';
import { TWO_LEVELS, makeTwoQ } from './twoModel';
import { ONE_LEVELS, makeOneQ } from './oneModel';

type AnyMaker = (kind: never, r: Rng, lv: number) => ProbQ;
export const G8_MAKE: Record<string, AnyMaker> = { liketerms: makeLtQ, formulas: makeFmQ, factoring: makeFcQ, algfrac: makeAfQ, quadratic: makeQdQ, radicals: makeRdQ, shapes: makeShQ, waves: makeWvQ, twostep: makeTwoQ, twoineq: makeTiQ, simplify: makeSxQ, circles: makeCiQ, boxes: makeBxQ, prisms: makePrQ, percents: makePcQ, pchange: makeChQ, numline: makeNlQ, plane: makePlQ, angles: makeAnQ, parallels: makePaQ, scaledraw: makeSdQ, moves: makeMoQ, powers: makePoQ, scinot: makeSnQ, data: makeDtQ, samples: makeSmQ, scatter: makeSpQ, gcflcm: makeGlQ, onestep: makeOneQ };
export const G8_LEVELS: Record<string, { id: string; label: string; color: string; kinds: readonly string[]; lv: number; what: string }[]> = { liketerms: LT_LEVELS, formulas: FM_LEVELS, factoring: FC_LEVELS, algfrac: AF_LEVELS, quadratic: QD_LEVELS, radicals: RD_LEVELS, shapes: SH_LEVELS, waves: WV_LEVELS, twostep: TWO_LEVELS, twoineq: TI_LEVELS, simplify: SX_LEVELS, circles: CI_LEVELS, boxes: BX_LEVELS, prisms: PR_LEVELS, percents: PC_LEVELS, pchange: CH_LEVELS, numline: NL_LEVELS, plane: PL_LEVELS, angles: AN_LEVELS, parallels: PA_LEVELS, scaledraw: SD_LEVELS, moves: MO_LEVELS, powers: PO_LEVELS, scinot: SN_LEVELS, data: DT_LEVELS, samples: SM_LEVELS, scatter: SP_LEVELS, gcflcm: GL_LEVELS, onestep: ONE_LEVELS };
const BY_ID: Record<string, string> = { lt: 'liketerms', fm: 'formulas', fc: 'factoring', af: 'algfrac', qd: 'quadratic', rd: 'radicals', sh: 'shapes', wv: 'waves', ts: 'twostep', ti: 'twoineq', sx: 'simplify', ci: 'circles', bx: 'boxes', pr: 'prisms', pc: 'percents', ch: 'pchange', nl: 'numline', pl: 'plane', an: 'angles', pa: 'parallels', sd: 'scaledraw', mo: 'moves', po: 'powers', sn: 'scinot', dt: 'data', sm: 'samples', sp: 'scatter', gl: 'gcflcm', os: 'onestep' };
export const g8MakeById = (id: string): AnyMaker | undefined => G8_MAKE[BY_ID[id.slice(0, 2)]];

// (it. 1256) grade 7's subjects, each with its workshop: the engine is that of the 6th grade (../six/subject.tsx)
import type { ProbCustom } from '../../probTry';
import { anglesTest } from './angles';
import { circlesTest } from './circles';
import { linesTest } from './lines';
import { percentChangeTest } from './percentChange';
import { prismsTest } from './prisms';
import { probabilityTest } from './probability';
import { proportionsTest } from './proportions';
import { samplesTest } from './samples';
import { scaleTest } from './scale';
import { simplifyTest } from './simplify';
import { twoIneqTest } from './twoIneq';
import { twoStepTest } from './twoStep';

export const SEVEN: Record<string, ProbCustom | undefined> = { twostep: twoStepTest, twoineq: twoIneqTest, simplify: simplifyTest, angles: anglesTest, circles: circlesTest, prisms: prismsTest, pchange: percentChangeTest, scaledraw: scaleTest, samples: samplesTest, proportions: proportionsTest, probability: probabilityTest, lines: linesTest };

// (it. 1255) grade 6's subjects, each with its workshop
import type { ProbCustom } from '../../probTry';
import { boxesTest } from './boxes';
import { dataTest } from './data';
import { factorsTest } from './factors';
import { shapesTest } from './flatShapes';
import { numberLineTest } from './numberLine';
import { oneStepTest } from './oneStep';
import { percentsTest } from './percents';
import { planeTest } from './plane';
import { powersTest } from './powers';
import { ratiosTest } from './ratios';

export const SIX: Record<string, ProbCustom | undefined> = { powers: powersTest, gcflcm: factorsTest, ratios: ratiosTest, percents: percentsTest, numline: numberLineTest, plane: planeTest, data: dataTest, shapes: shapesTest, boxes: boxesTest, onestep: oneStepTest };

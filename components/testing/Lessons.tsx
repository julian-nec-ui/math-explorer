"use client";

import { KeyWords } from '../ui/KeyIcon';
import { useCallback, useMemo, useState, type ReactElement } from 'react';
import { voiceHush } from '../explorer/voice';
import { type Question } from './model/additionModel';
import { Demo, NEXT } from './AdditionTest';
import { type AdditionTest } from './useAdditionTest';
import { TryIt } from './TryIt';
import { lessonsTour } from './lessons/lessonsTour';
import { type LessonDef, lessonQuestions } from './lessons/lessonExamples';
import { LESSON_COLOR } from './pics/lessonPics';
import { LESSONS } from './lessons/lessonsAdd';
import { SUB_LESSONS } from './lessons/lessonsSub';
import { MUL_LESSONS } from './lessons/lessonsMul';
import { DIV_LESSONS } from './lessons/lessonsDiv';
import { FRAC_LESSONS } from './lessons/lessonsFrac';
import { PROB_LESSONS } from './lessons/lessonsProb';
import { LINE_LESSONS } from './lessons/lessonsLines';
import { equalTest } from './custom/equalTest';
import { SIX } from './custom/six';
import { SEVEN } from './custom/seven';
import { tenthsTest } from './custom/tenthsTest';
import { moneyTest } from './custom/moneyTest';
import { placeTest } from './custom/placeTest';
import { ProbTest, ProbTry, probShowPages, type Level, type Maker } from './probTry';
import { LINE_LEVELS, makeLine } from './model/lineModel';
import { PLACE_LEVELS, makePlace } from './model/pvModel';
import { PLACE_LESSONS } from './lessons/lessonsPlace';
import { MT_LEVELS, makeMt } from './model/mtModel';
import { MT_LESSONS } from './lessons/lessonsMoneyTime';
import { EF_LEVELS, makeEf } from './model/efModel';
import { EF_LESSONS } from './lessons/lessonsEqualFrac';
import { TH_LEVELS, makeTh } from './model/thModel';
import { TH_LESSONS } from './lessons/lessonsTenths';
import { RA_LEVELS, makeRa } from './model/raModel';
import { RA_LESSONS } from './lessons/lessonsRatios';
import { PP_LEVELS, makePp } from './model/ppModel';
import { PP_LESSONS } from './lessons/lessonsProportions';
import { PY_LEVELS, makePy } from './model/pyModel';
import { PY_LESSONS } from './lessons/lessonsPythagoras';
import { FN_LEVELS, makeFn } from './model/fnModel';
import { FN_LESSONS } from './lessons/lessonsFunctions';
import { EQ_LEVELS, makeEq } from './model/eqModel';
import { EQ_LESSONS } from './lessons/lessonsEquations';
import { SY_LEVELS, makeSy } from './model/syModel';
import { SY_LESSONS } from './lessons/lessonsSystems';
import { VO_LEVELS, makeVo } from './model/voModel';
import { VO_LESSONS } from './lessons/lessonsVolume';
import { AR_LEVELS, makeAr } from './model/arModel';
import { AR_LESSONS } from './lessons/lessonsAreas';
import { IV_LEVELS, makeIv } from './model/ivModel';
import { IV_LESSONS } from './lessons/lessonsIntervals';
import { UN_LEVELS, makeUn } from './model/unModel';
import { UN_LESSONS } from './lessons/lessonsUnion';
import { IQ_LEVELS, makeIqQ } from './model/iqModel';
import { IQ_LESSONS } from './lessons/lessonsInequal';
import { SH_LESSONS, WV_LESSONS } from './lessons/lessonsGeo';
import { TWO_LESSONS } from './lessons/lessonsTwoStep';
import { TI_LESSONS } from './lessons/lessonsTwoIneq';
import { SX_LESSONS } from './lessons/lessonsSimplify';
import { CI_LESSONS } from './lessons/lessonsCircles';
import { BX_LESSONS } from './lessons/lessonsBoxes';
import { PR_LESSONS } from './lessons/lessonsPrisms';
import { PC_LESSONS } from './lessons/lessonsPercents';
import { CH_LESSONS } from './lessons/lessonsChange';
import { NL_LESSONS } from './lessons/lessonsNumberLine';
import { PL_LESSONS } from './lessons/lessonsPlane';
import { AN_LESSONS } from './lessons/lessonsAngles';
import { PA_LESSONS } from './lessons/lessonsParallels';
import { SD_LESSONS } from './lessons/lessonsScale';
import { MO_LESSONS } from './lessons/lessonsMoves';
import { PO_LESSONS } from './lessons/lessonsPowers';
import { SN_LESSONS } from './lessons/lessonsScientific';
import { DT_LESSONS } from './lessons/lessonsData';
import { SM_LESSONS } from './lessons/lessonsSamples';
import { SP_LESSONS } from './lessons/lessonsScatter';
import { GL_LESSONS } from './lessons/lessonsFactors';
import { ONE_LESSONS } from './lessons/lessonsOneStep';
import { AF_LESSONS, FC_LESSONS, FM_LESSONS, LT_LESSONS, QD_LESSONS, RD_LESSONS } from './lessons/lessonsG8';
import { G8_LEVELS, G8_MAKE, g8MakeById } from './model/askMakers';
import { STORES } from '../../lib/testStore';
import { type LessonsState } from './useLessons';
import { fracNodes } from '../math/inlineFrac';
import { ExportPdfButton } from './pdf/ExportPdf';

export { useLessons, type LessonsState } from './useLessons';
// (it. 331) split: lessonPics (the pictures), lessonExamples (random numbers, examples, the lesson type), lessonsAdd /
// lessonsSub (the lessons themselves), useLessons (open lesson, progress); this file: the list, a lesson, Learn
// Lessons (Julian, it. 316): addition taught from the very beginning, one small lesson after the other — Basic (units
// and tens, 1 digit, 10 and more, 2 digits without and with carry, 3 digits, big numbers) then Advanced (decimals, and
// next numbers with a minus). Each lesson: Learn (a few pictures, each with its words in the balloon, said aloud with
// the words turning green, as everywhere) → Show me (3–4 random examples worked out step by step: the demo of Show me
// how; More examples gives new ones) → Try it (the child does each step: next iteration).
// What is done is remembered (LESSONS_KEY): ✓ Learn, ✓ Show me.

// the lessons of an operation (multiplication since it. 337, division and fractions since it. 338)
export const lessonsOf = (op: string): LessonDef[] | null => (op === 'twostep' ? TWO_LESSONS : op === 'twoineq' ? TI_LESSONS : op === 'simplify' ? SX_LESSONS : op === 'circles' ? CI_LESSONS : op === 'boxes' ? BX_LESSONS : op === 'prisms' ? PR_LESSONS : op === 'percents' ? PC_LESSONS : op === 'pchange' ? CH_LESSONS : op === 'numline' ? NL_LESSONS : op === 'plane' ? PL_LESSONS : op === 'angles' ? AN_LESSONS : op === 'parallels' ? PA_LESSONS : op === 'scaledraw' ? SD_LESSONS : op === 'moves' ? MO_LESSONS : op === 'powers' ? PO_LESSONS : op === 'scinot' ? SN_LESSONS : op === 'data' ? DT_LESSONS : op === 'samples' ? SM_LESSONS : op === 'scatter' ? SP_LESSONS : op === 'gcflcm' ? GL_LESSONS : op === 'onestep' ? ONE_LESSONS : op === 'shapes' ? SH_LESSONS : op === 'waves' ? WV_LESSONS : op === 'addition' ? LESSONS : op === 'subtraction' ? SUB_LESSONS : op === 'multiplication' ? MUL_LESSONS : op === 'division' ? DIV_LESSONS : op === 'fractions' ? FRAC_LESSONS : op === 'probability' ? PROB_LESSONS : op === 'lines' ? LINE_LESSONS : op === 'placevalue' ? PLACE_LESSONS : op === 'moneytime' ? MT_LESSONS : op === 'equalfrac' ? EF_LESSONS : op === 'tenths' ? TH_LESSONS : op === 'ratios' ? RA_LESSONS : op === 'proportions' ? PP_LESSONS : op === 'pythagoras' ? PY_LESSONS : op === 'functions' ? FN_LESSONS : op === 'equations' ? EQ_LESSONS : op === 'systems' ? SY_LESSONS : op === 'volume' ? VO_LESSONS : op === 'areas' ? AR_LESSONS : op === 'intervals' ? IV_LESSONS : op === 'unions' ? UN_LESSONS : op === 'inequal' ? IQ_LESSONS : op === 'liketerms' ? LT_LESSONS : op === 'formulas' ? FM_LESSONS : op === 'factoring' ? FC_LESSONS : op === 'algfrac' ? AF_LESSONS : op === 'quadratic' ? QD_LESSONS : op === 'radicals' ? RD_LESSONS : null);

// (it. 839) the lessons' list: Export PDF · All N lessons (in the frame's top row)
export function LessonsExportButton({ op, opLabel }: { op: string; opLabel: string }): ReactElement | null {
  const list = lessonsOf(op);
  return list ? <ExportPdfButton list={list} opLabel={opLabel} /> : null;
}

export { Learn, LEARN_KEY, type LearnIntro } from './LearnPages';
import { Learn } from './LearnPages';

// ——— the list ———
export function Card({ def, n, done, here, onOpen }: { def: LessonDef; n: number; done: { learn?: boolean; show?: boolean; try?: boolean }; here: boolean; onOpen: (at?: 'learn' | 'show' | 'try') => void }): ReactElement {
  // (it. 342, Julian: the cards taller, less crowded) the labels on their own row under the number, from its left edge,
  // less round; all the cards of a section the same height (the grid's rows: auto-rows-fr), and of both sections where
  // two columns are narrow (tablet upright, phone sideways: titles and labels take two lines)
  // (it. 343, Julian: a child presses them) Learn / Show me / Try it are buttons: straight to that part of this lesson
  // (the card itself still opens Learn); bigger, a shadow under them, pushed down when pressed, the edge lit on hover.
  // Start here stays a label, a tag on the card's top edge
  const part = (on: boolean | undefined, label: string, at: 'learn' | 'show' | 'try') => (
    <button type="button" data-lesson-go={at} onClick={e => { e.stopPropagation(); onOpen(at); }}
      className={`mxk mxk-mini mxk-dk ${on ? 'text-[#86d3a0]!' : ''}`}>
      <KeyWords n={on ? 'check' : at === 'learn' ? 'book' : at === 'show' ? 'eye' : 'pencil'} t={label} />
    </button>
  );
  const inner = (
    <>
      {/* (Start here: a tag on the card's top edge, so the three buttons keep one row) */}
      {here && !def.soon && <span className="absolute -top-[0.5rem] right-3 rounded-[0.3rem] border border-violet-400 bg-violet-500 px-[0.45rem] py-[0.2rem] text-[0.62rem] font-black uppercase tracking-wide leading-none text-white shadow-[0_2px_6px_rgba(0,0,0,0.5)]">Start here</span>}
      <span className="flex items-center gap-3 min-w-0">
        <span className={`shrink-0 flex items-center justify-center w-[2.1rem] h-[2.1rem] rounded-full text-[1rem] font-black ${def.soon ? 'bg-zinc-800 text-zinc-500' : 'bg-violet-500/25 text-violet-200 border border-violet-400/60'}`}>{n}</span>
        <span className="flex flex-col items-start gap-[0.4rem] min-w-0 text-left">
          <span className={`text-[0.98rem] font-black leading-tight ${def.soon ? 'text-zinc-400' : 'text-white'}`}>{def.title}</span>
          <span className="text-[0.78rem] leading-tight text-zinc-400">{fracNodes(def.sub)}</span>
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-(--k-gap) mt-auto pt-3.5">
        {def.soon ? <span className="whitespace-nowrap rounded-[0.3rem] border border-amber-500/60 px-[0.6rem] py-[0.32rem] text-[0.78rem] font-bold leading-none text-amber-300">Coming next</span>
          : <>{part(done.learn, 'Learn', 'learn')}{def.examples && part(done.show, 'Show me', 'show')}{def.examples && !def.noTry && part(done.try, 'Try it', 'try')}</>}
      </span>
    </>
  );
  return def.soon ? (
    <div data-lesson-card={def.id} className="flex flex-col items-stretch p-2.5 pb-3 sm:@max-[32rem]:min-h-[10.6rem] rounded-xl border border-dashed border-zinc-700 bg-zinc-950/30 opacity-80">{inner}</div>
  ) : (
    // (a div, not a button: buttons can't hold buttons)
    <div role="button" tabIndex={0} data-lesson-card={def.id} onClick={() => onOpen()} onKeyDown={e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpen(); } }}
      className={`relative flex flex-col items-stretch p-2.5 pb-3 sm:@max-[32rem]:min-h-[10.6rem] rounded-xl border bg-zinc-950/40 cursor-pointer transition-[background-color,box-shadow,translate] duration-200 hover:bg-zinc-800/60 hover:-translate-y-px ${here ? 'border-violet-400 shadow-[0_0_14px_rgba(139,92,246,0.35)]' : 'border-zinc-700'}`}>{inner}</div>
  );
}

// the lessons inside the frame: the list, or one lesson (Learn / Show me)
export function LessonsView({ ls, op, opLabel, onAddition }: { ls: LessonsState; op: string; opLabel: string; onAddition?: () => void }): ReactElement {
  const list = lessonsOf(op) ?? LESSONS;
  const sub = op === 'subtraction', mul = op === 'multiplication', div = op === 'division', frac = op === 'fractions', prob = op === 'probability', lines = op === 'lines', place = op === 'placevalue', mt = op === 'moneytime', ef = op === 'equalfrac', th = op === 'tenths', ra = op === 'ratios', pp = op === 'proportions', py = op === 'pythagoras', fn = op === 'functions', eq = op === 'equations', sy = op === 'systems', vo = op === 'volume', ar = op === 'areas', ivs = op === 'intervals', uns = op === 'unions', iqs = op === 'inequal';
  const anyTry = list.some(d => d.examples && !d.noTry);
  // (it. 1065) the five new subjects of grade 8: their words for the tour and the list
  const G8W: Record<string, [string, string]> = { liketerms: ['to put like terms together', 'times, x times x, brackets and the value at x'], formulas: ['the short formulas, (a + b)² and the others', '(x + p)(x + q), and quick sums with the formulas'], factoring: ['to write a sum as a product', 'perfect squares and the two numbers'], algfrac: ['about fractions with x', 'other bottoms, times and divided by'], quadratic: ['to solve quadratic equations', 'Δ, the formula, and two, one or none'], radicals: ['to work with square roots', 'times, divided by, no root on the bottom, the other half'], shapes: ['to find how far it is around a shape, and how much is inside', 'the trapezoid and the circle'], waves: ['to read sine and cosine waves', 'how long one wave is, and waves moved up'], twostep: ['to undo two steps and find x', 'fractions and decimals, longer equations, stories, and how to find a mistake'], numline: ['to find your way below zero, and to say which number is greater', 'parts of a step, how far apart, money owed, and how to find a mistake'], scaledraw: ['to read a plan and a map, and to draw something at a scale', 'what an area does, another scale, models, and how to find a mistake'], powers: ['to write a power, to work it out, squares, cubes and tens', 'what comes first, x², doubling, and how to find a mistake'], gcflcm: ['to find factors, the greatest common one, the least common multiple, and the primes', 'both out of the primes, which of the two, fractions, and how to find a mistake'], scatter: ['to read a cloud of points, and to find its line and what the line says', 'to predict, two-way tables, together or because, and how to find a mistake'], samples: ['what a sample is, when it is fair, and how to estimate for everyone', 'how different two groups are, fish in a pond, what we can say, and how to find a mistake'], data: ['to read a dot plot and a histogram, to find the median and the mean', 'how far apart numbers are, box plots, mean or median, and how to find a mistake'], scinot: ['to add and subtract exponents, and to write big and small numbers short', 'times, divided and plus in scientific notation, and how to find a mistake'], moves: ['to slide, mirror, turn and grow a shape on the plane', 'the way back, rules with x and y, two moves, and how to find a mistake'], angles: ['to measure a turn, and to find what is missing to 90 or to 180 degrees', 'an x in an angle, three sides that close, and how to find a mistake'], parallels: ['to find all the angles at two parallel lines, and in a triangle', 'an x in the angles, the same shape, parallel or not, and how to find a mistake'], plane: ['to find a point by its two numbers, and to say in which quadrant it is', 'the last corner, around and inside a rectangle, maps, and how to find a mistake'], percents: ['to find a percent of a number, and what percent a part is', 'back to the whole, scores, over 100%, and how to find a mistake'], pchange: ['to count with sales, tips and tax, and to say how many percent more or less it is', 'the price before a sale, percent error, up and down again, and how to find a mistake'], boxes: ['to find how much fits in a box, and how much paper covers it', 'tents and pyramids, back to the height, volume or surface, and how to find a mistake'], prisms: ['to find the volume of any prism, and to put two together', 'surface area, cuts, back to the height, and how to find a mistake'], circles: ['to find how far it is around a circle, and how much is inside', 'from the edge back to the radius, halves and rings, wheels and pizzas, and how to find a mistake'], simplify: ['to put like terms together, and to open parentheses', 'a minus before the parentheses, fractions, factoring, percents, and how to find a mistake'], twoineq: ['to find all the numbers that work, and why the sign turns', 'parentheses, fractions and decimals, at least and at most, and how to find a mistake'], onestep: ['to undo one move and find x', 'fractions, decimals, stories, and more than or less than'] };
  const g8w = G8W[op];
  // (it. 324) the tour's Try it: a lesson with two digits and a carry / borrow
  lessonsTour.tryAt = g8w ? 2 : sub ? 2 : mul ? 3 : div ? 4 : frac ? 2 : prob ? 1 : place || mt || ef || th || ra || pp || py || fn || eq || sy || vo || ar || ivs || uns || iqs ? 2 : 4;
  lessonsTour.advanced = g8w ? g8w[1] : uns ? 'and / or, infinity, the whole numbers they share, and real life' : ivs ? 'infinity, the whole numbers in it, how long it is, and intervals in real life' : ar ? 'the cone, the pyramid, working backwards, and areas in real life' : vo ? 'the sphere, finding the height, which holds the most, real-life volumes, pyramids on any base and frustums' : sy ? 'elimination, no solution or infinitely many, and stories' : fn ? 'the slope, crossing the y-axis, and the rule from a table' : eq ? 'a minus, x on both sides, and stories' : py ? 'finding a leg, right triangle or not, ladders and distances' : pp ? 'proportional or not, solving a proportion, and using k' : ra ? 'the simplest form, the part of the whole, and the unit rate' : th ? 'tenths as hundredths, comparing decimals, and money' : ef ? 'the simplest form, comparing fractions, and comparing with one half' : mt ? 'the fewest coins, making change, later and earlier, and 24-hour time' : place ? '10 more and 10 less, trading ten ones for a ten, and one hundred' : lines ? 'fraction slopes, y for any x, the slope from two points, flat lines and lines going down' : prob ? 'two things at once: or, and, trees, and trying it many times' : div ? 'bigger numbers, and going on after the point' : frac ? 'harder denominators, multiplying and dividing fractions, and fractions with a minus' : 'decimal numbers, and numbers with a minus';
  lessonsTour.tryWord = g8w || div || frac || prob || lines || place || mt || ef || th || ra || pp || py || fn || eq || sy || vo || ar || ivs || uns || iqs ? 'box' : 'column';
  const firstOpen = list.findIndex(d => !d.soon && !(ls.progress[d.id]?.learn && (!d.examples || (ls.progress[d.id]?.show && (d.noTry || ls.progress[d.id]?.try)))));
  if (onAddition || !lessonsOf(op)) return (
    <div className="flex flex-col items-start gap-3 py-2">
      <p className="text-[1rem] text-zinc-300">Lessons for <b className="text-white">{opLabel}</b> are coming soon. Start with the <b className="text-[#66ffff]">Addition</b> lessons.</p>
      <button type="button" className={NEXT} onClick={() => onAddition?.()}><KeyWords t="Addition lessons »" /></button>
    </div>
  );
  if (ls.open === null) return (
    <div className="animate-demo-in flex flex-col gap-4">
      <p className="text-[0.95rem] sm:text-[1.05rem] text-zinc-300 leading-relaxed">Learn {g8w ? <>{g8w[0]}</> : iqs ? <>to solve inequalities, and to write the answer as an interval</> : uns ? <>what two intervals share, and what they make together</> : ivs ? <>about intervals, pieces of the number line</> : ar ? <>about the areas of solids, opened flat</> : vo ? <>about volume: cylinders, cones and spheres</> : sy ? <>to solve systems of equations</> : fn ? <>about functions</> : eq ? <>to solve equations</> : py ? <>about the Pythagorean theorem</> : pp ? <>about proportions</> : ra ? <>about ratios</> : th ? <>about tenths and hundredths</> : ef ? <>about equal fractions</> : mt ? <>about money and time</> : place ? <>about tens and ones</> : lines ? <>about slopes and straight lines</> : prob ? <>about probability</> : frac ? <>about fractions</> : <>to {sub ? 'subtract' : mul ? 'multiply' : div ? 'divide' : 'add'}</>} <b className="text-white">step by step</b>, from the very beginning. {list.some(d => d.examples) ? <>Each lesson: <b className="text-violet-300">Learn</b>, then <b className="text-violet-300">Show me</b> examples{anyTry ? <>, then <b className="text-violet-300">Try it</b> yourself</> : null}.</> : <>Each lesson: <b className="text-violet-300">Learn</b>, with pictures, read aloud. Show me and Try it are coming next.</>}</p>
      {(['basic', 'advanced'] as const).map(part => (
        <section key={part} className="flex flex-col gap-2">
          <h3 className="text-[0.8rem] font-black uppercase tracking-[0.18em]" style={{ color: part === 'basic' ? LESSON_COLOR : '#f0abfc' }}>{part === 'basic' ? 'Basic' : 'Advanced'}{part === 'advanced' && <span className="ml-2 normal-case tracking-normal font-semibold text-zinc-500">when Basic is done</span>}</h3>
          <div className="@container grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 auto-rows-fr gap-x-2 gap-y-3">
            {list.map((d, i) => d.part === part && <Card key={d.id} def={d} n={i + 1} done={ls.progress[d.id] ?? {}} here={i === firstOpen} onOpen={at => ls.openLesson(i, at)} />)}
          </div>
        </section>
      ))}
    </div>
  );
  return <Lesson ls={ls} list={list} opLabel={opLabel} />;
}

export function Lesson({ ls, list, opLabel }: { ls: LessonsState; list: LessonDef[]; opLabel: string }): ReactElement {
  const i = Math.min(ls.open ?? 0, list.length - 1);
  const def = list[i];
  const nextI = list.findIndex((d, k) => k > i && !d.soon);
  // (new random ones each time: Show me's examples, and each round of Try it — 3 exercises)
  const makeQs = useCallback((): Question[] => lessonQuestions(def), [def]);
  const examples = useMemo(() => makeQs(), [makeQs, ls.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const makeTry = useCallback(() => makeQs().slice(0, 3), [makeQs]);
  const { mark, setPart, setSeed, openLesson, close } = ls;
  const t = useMemo(() => ({ demo: examples, endDemo: close, level: 'beginner', start: () => {} }) as unknown as AdditionTest, [examples, close]);
  const onShowDone = useCallback(() => mark(def.id, 'show'), [mark, def.id]);
  const tab = (on: boolean, n: number, label: string, go?: () => void, soon = false) => (
    <button type="button" data-lesson-tab={label} onClick={go} disabled={soon}
      className={`${soon ? 'max-sm:hidden' : ''} flex items-center gap-1.5 low:gap-1 h-8 low:h-7 pl-1 low:pl-2.5 pr-2.5 max-[23.75rem]:pr-2 max-[23.75rem]:gap-1 rounded-full border text-[0.72rem] low:text-[0.66rem] font-black uppercase tracking-wider max-[23.75rem]:tracking-wide transition-colors duration-200 ${on ? 'border-violet-400 bg-violet-500/30 text-white' : soon ? 'border-zinc-800 text-zinc-600 cursor-default' : 'border-zinc-700 text-zinc-300 cursor-pointer hover:bg-zinc-800/70'}`}>
      <span className={`flex low:hidden items-center justify-center w-6 h-6 rounded-full text-[0.75rem] ${on ? 'bg-violet-400 text-zinc-950' : 'bg-zinc-800'}`}>{n}</span>{label}{soon && <span className="normal-case tracking-normal font-semibold text-zinc-600">soon</span>}
    </button>
  );
  const nextLabel = nextI >= 0 ? 'Next lesson »' : 'All lessons';
  const toNext = () => (nextI >= 0 ? openLesson(nextI) : close());
  return (
    <div className="flex flex-col gap-(--k-layer) low:gap-2">
      {/* (it. 826) sideways: the title and the three parts in one row (the title cut short if it must) */}
      <div className="flex flex-wrap low:flex-nowrap items-center justify-between gap-(--k-gap) low:-mt-[2.5rem] low:ml-[12rem] max-sm:low:ml-[6.25rem] low:h-8">
        {/* (it. 839) Export PDF · This lesson, beside the lesson's title (the three parts keep their one row on a phone) */}
        <span className="flex items-center gap-(--k-gap) min-w-0">
          <span className="min-w-0 text-[0.95rem] sm:text-[1.1rem] low:text-[0.8rem] land:truncate max-md:low:line-clamp-2 max-md:low:text-[0.74rem] max-md:low:leading-[1.15] font-black uppercase tracking-[0.1em] low:tracking-[0.06em] max-md:low:tracking-[0.03em]" style={{ color: LESSON_COLOR }}><span className="max-md:low:hidden">Lesson </span>{i + 1} · {def.title}</span>
          <ExportPdfButton list={list} at={i} opLabel={opLabel} />
        </span>
        <div className="flex flex-wrap low:flex-nowrap low:shrink-0 items-center gap-(--k-gap) low:gap-1.5">
          {tab(ls.part === 'learn', 1, 'Learn', () => { voiceHush(); setPart('learn'); setSeed(x => x + 1); })}
          {def.examples && tab(ls.part === 'show', 2, 'Show me', () => { voiceHush(); setPart('show'); setSeed(x => x + 1); })}
          {def.examples && !def.noTry && tab(ls.part === 'try', 3, 'Try it', () => { voiceHush(); setPart('try'); setSeed(x => x + 1); })}
        </div>
      </div>
      {ls.part === 'learn' ? (
        <Learn key={`l${ls.seed}`} def={def} seed={ls.seed} endLabel={def.examples ? 'Show me »' : nextLabel} intro={{ head: `Lesson ${i + 1}`, title: def.title, say: `Lesson ${i + 1}: ${def.title}. Let's start!` }}
          onEnd={() => { mark(def.id, 'learn'); if (def.examples) { voiceHush(); setPart('show'); setSeed(x => x + 1); } else toNext(); }} />
      ) : def.prob || def.line || def.pv || def.mt || def.ef || def.th || def.ra || def.pp || def.py || def.fn || def.eq || def.sy || def.vo || def.ar || def.iv || def.un || def.iq || def.g8 ? (
        // (it. 368) Probability: Show me = worked examples as Learn pages (the same voice, counting, Autoplay); Try it its own
        ls.part === 'show' ? (
          <Learn key={`s${ls.seed}`} def={{ ...def, examples: undefined, pages: () => probShowPages(def.line ?? def.pv ?? def.mt ?? def.ef ?? def.th ?? def.ra ?? def.pp ?? def.py ?? def.fn ?? def.eq ?? def.sy ?? def.vo ?? def.ar ?? def.iv ?? def.un ?? def.iq ?? def.g8 ?? def.prob ?? [], def.plv ?? 1, 3, def.line ? makeLine : def.pv ? (makePlace as Maker) : def.mt ? (makeMt as Maker) : def.ef ? (makeEf as Maker) : def.th ? (makeTh as Maker) : def.ra ? (makeRa as Maker) : def.pp ? (makePp as Maker) : def.py ? (makePy as Maker) : def.fn ? (makeFn as Maker) : def.eq ? (makeEq as Maker) : def.sy ? (makeSy as Maker) : def.vo ? (makeVo as Maker) : def.ar ? (makeAr as Maker) : def.iv ? (makeIv as Maker) : def.un ? (makeUn as Maker) : def.iq ? (makeIqQ as Maker) : def.g8 ? (g8MakeById(def.id) as Maker | undefined) : undefined) }} seed={ls.seed + 50} endLabel="Try it »" intro={{ head: 'Show me', title: def.title, say: "Let's watch some examples." }}
            onEnd={() => { mark(def.id, 'show'); voiceHush(); setPart('try'); setSeed(x => x + 1); }} />
        ) : (
          <ProbTry key={`t${ls.seed}`} kinds={def.line ?? def.pv ?? def.mt ?? def.ef ?? def.th ?? def.ra ?? def.pp ?? def.py ?? def.fn ?? def.eq ?? def.sy ?? def.vo ?? def.ar ?? def.iv ?? def.un ?? def.iq ?? def.g8 ?? def.prob ?? []} lv={def.plv ?? 1} make={def.line ? (makeLine as Maker) : def.pv ? (makePlace as Maker) : def.mt ? (makeMt as Maker) : def.ef ? (makeEf as Maker) : def.th ? (makeTh as Maker) : def.ra ? (makeRa as Maker) : def.pp ? (makePp as Maker) : def.py ? (makePy as Maker) : def.fn ? (makeFn as Maker) : def.eq ? (makeEq as Maker) : def.sy ? (makeSy as Maker) : def.vo ? (makeVo as Maker) : def.ar ? (makeAr as Maker) : def.iv ? (makeIv as Maker) : def.un ? (makeUn as Maker) : def.iq ? (makeIqQ as Maker) : def.g8 ? (g8MakeById(def.id) as Maker | undefined) : undefined} onFinish={() => mark(def.id, 'try')} next={{ label: nextLabel, go: toNext }} />
        )
      ) : (
        ls.part === 'show' ? (
        <Demo key={`d${ls.seed}`} t={t} lesson={{ title: 'Show me: examples', color: LESSON_COLOR, onMore: () => { voiceHush(); setSeed(x => x + 1); }, next: def.noTry ? { label: nextLabel, go: toNext } : { label: 'Try it »', go: () => { voiceHush(); setPart('try'); setSeed(x => x + 1); } }, onDone: onShowDone }} />
        ) : (
        <TryIt key={`t${ls.seed}`} make={makeTry} onFinish={() => mark(def.id, 'try')} next={{ label: nextLabel, go: toNext }} word={def.op === 'sub' ? 'subtractions' : def.op === 'mul' ? 'multiplications' : def.op === 'div' ? 'divisions' : def.op === 'frac' ? 'fraction exercises' : 'additions'} />
        )
      )}
    </div>
  );
}

export { LeaveLessonDialog } from './testUi';

// (it. 369) Probability's test in the Testing frame; its Show me how: worked examples of the level's kinds, as Learn pages
// (it. 704) Slope & Lines' test too (`op` 'lines'): the same test, its own questions, levels and storage
export const SOON_TESTS = new Set<string>([]);
export function ProbTestFrame({ onRun, op = 'probability', opLabel }: { onRun?: (r: { on: boolean; answered: number; total?: number; show?: boolean }) => void; op?: string; opLabel?: string }): ReactElement {
  const [n, setN] = useState(0);
  // (it. 1060) the subjects whose questions are still to come: no probability test in their place
  if (SOON_TESTS.has(op)) return <p className="text-[1rem] text-zinc-300">The test for <b className="text-white">{opLabel}</b> is coming soon. Try it on the board in <b className="text-[#66ffff]">Learning</b> first.</p>;
  const lines = op === 'lines';
  // (it. 827) Place value: its own questions, levels and store
  const place = op === 'placevalue';
  // (it. 832) Money & Time too
  const mt = op === 'moneytime';
  // (it. 903) Equal Fractions too
  const ef = op === 'equalfrac';
  // (it. 904) Tenths & Hundredths too
  const th = op === 'tenths';
  // (it. 910) Ratios too
  const ra = op === 'ratios';
  // (it. 913) Proportions too
  const pp = op === 'proportions';
  const py = op === 'pythagoras';
  const fn = op === 'functions', eq = op === 'equations', sy = op === 'systems', vo = op === 'volume', ar = op === 'areas', ivs = op === 'intervals', uns = op === 'unions', iqs = op === 'inequal';
  const g8 = G8_MAKE[op] ? op : null;
  const make = g8 ? (G8_MAKE[g8] as Maker) : lines ? (makeLine as Maker) : place ? (makePlace as Maker) : mt ? (makeMt as Maker) : ef ? (makeEf as Maker) : th ? (makeTh as Maker) : ra ? (makeRa as Maker) : pp ? (makePp as Maker) : py ? (makePy as Maker) : fn ? (makeFn as Maker) : eq ? (makeEq as Maker) : sy ? (makeSy as Maker) : vo ? (makeVo as Maker) : ar ? (makeAr as Maker) : ivs ? (makeIv as Maker) : uns ? (makeUn as Maker) : iqs ? (makeIqQ as Maker) : undefined;
  return <ProbTest op={op} custom={place ? placeTest : mt ? moneyTest : ef ? equalTest : th ? tenthsTest : SIX[op] ?? SEVEN[op]} onRun={onRun} opLabel={opLabel} make={make} levels={g8 ? (G8_LEVELS[g8] as Level[]) : lines ? (LINE_LEVELS as Level[]) : place ? (PLACE_LEVELS as Level[]) : mt ? (MT_LEVELS as Level[]) : ef ? (EF_LEVELS as Level[]) : th ? (TH_LEVELS as Level[]) : ra ? (RA_LEVELS as Level[]) : pp ? (PP_LEVELS as Level[]) : py ? (PY_LEVELS as Level[]) : fn ? (FN_LEVELS as Level[]) : eq ? (EQ_LEVELS as Level[]) : sy ? (SY_LEVELS as Level[]) : vo ? (VO_LEVELS as Level[]) : ar ? (AR_LEVELS as Level[]) : ivs ? (IV_LEVELS as Level[]) : uns ? (UN_LEVELS as Level[]) : iqs ? (IQ_LEVELS as Level[]) : undefined} store={STORES[op]} hint={op === 'twostep' ? 'Type each answer as a whole number (it can be below 0), or pick the right one.' : g8 || ivs || uns || iqs ? 'Pick the right one, or type a whole number.' : vo || ar ? 'Type the number in front of π (a whole number), or pick the right one.' : sy || fn ? 'Type each answer as a whole number (it can be below 0), or pick the right one.' : py || eq ? 'Type each answer as a whole number, or pick the right one.' : lines ? "Type each answer as a number: a whole number, or a fraction (top over bottom) when it needs one." : place || mt ? 'Type each answer as a number, or pick the right one.' : ef || th || ra || pp ? 'Type each answer as a number, or a fraction (top over bottom), or pick the right one.' : undefined} showMe={(kinds: readonly string[], lv: number, back: () => void) => (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[0.95rem] sm:text-[1.1rem] font-black uppercase tracking-[0.1em]" style={{ color: LESSON_COLOR }}>Show me how</span>
        <button type="button" className={NEXT} onClick={() => { voiceHush(); setN(x => x + 1); back(); }}><KeyWords t="« Back to the test" /></button>
      </div>
      <Learn key={`ps${n}`} def={{ id: 'prob-show', part: 'basic', title: '', sub: '', pages: () => probShowPages(kinds, lv, 3, make) }} seed={90 + n} endLabel="Back to the test" onEnd={() => { setN(x => x + 1); back(); }} />
    </div>
  )} />;
}

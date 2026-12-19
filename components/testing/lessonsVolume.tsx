"use client";

// (it. 950) Volume — grade 8 (8.G.9): what volume is (the base times the height); the cylinder; the diameter; the cone as
// a third; then (Advanced) the sphere, finding the height, which holds the most, and real-life volumes. Julian: 3–4
// examples a lesson. Each lesson's Show me / Try it: questions of its kinds (voModel), new numbers every time
import { type ReactNode } from 'react';
import { type LessonDef } from './lessonExamples';
import { Fig } from './voModel';
import { Fr } from '../operations/grade8/volGeo';

const W = ({ children }: { children: ReactNode }) => <span className="inline-flex flex-col items-center gap-1 text-[1.2rem] font-bold text-zinc-100" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{children}</span>;

export const VO_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'vo1', examples: [], vo: ['base'], plv: 0, part: 'basic', title: 'What volume is', sub: 'How much a shape holds', pages: () => [
    { text: <><b>Volume</b> is how much space is inside a shape: how much water it holds. We measure it in cubes, like cm³.</>, pic: <Fig t={0} r={3} h={4} fill={1} /> },
    { text: <>A cylinder is a stack of circles. Start with the bottom one: its area is <b>πr²</b>. With r = 3 that is 9π.</>, pic: <Fig t={0} r={3} h={4} disk /> },
    { text: <>With r = 2 the base is 4π; with r = 5 it is 25π. Square the radius, then write π.</>, pic: <Fig t={0} r={5} h={4} disk /> },
  ] },
  { id: 'vo2', examples: [], vo: ['cyl'], plv: 0, part: 'basic', title: 'The cylinder', sub: 'The base times the height', pages: () => [
    { text: <>Pile the base up, layer by layer, h layers high: <b>V = πr²h</b>.</>, pic: <Fig t={0} r={3} h={5} fill={1} /> },
    { text: <>r = 3, h = 5: the base is 9π, times 5 is 45π. About 141.4.</>, pic: <W><span>V = π·3²·5</span><span>= 45π ≈ 141.4</span></W> },
    { text: <>r = 2, h = 7: 4π · 7 = 28π.</>, pic: <Fig t={0} r={2} h={7} /> },
    { text: <>r = 4, h = 3: 16π · 3 = 48π.</>, pic: <Fig t={0} r={4} h={3} /> },
  ] },
  { id: 'vo3', examples: [], vo: ['diam'], plv: 1, part: 'basic', title: 'Using the diameter', sub: 'Halve it first', pages: () => [
    { text: <>Sometimes you get the <b>diameter</b>, the whole width. The radius is half of it.</>, pic: <Fig t={0} r={3} h={5} dia /> },
    { text: <>d = 6, h = 5: r = 3, so V = 9π · 5 = 45π.</>, pic: <W><span>r = 6 ÷ 2 = 3</span><span>V = 45π</span></W> },
    { text: <>d = 10, h = 2: r = 5, V = 25π · 2 = 50π.</>, pic: <Fig t={0} r={5} h={2} dia /> },
  ] },
  { id: 'vo4', examples: [], vo: ['third', 'cone'], plv: 1, part: 'basic', title: 'The cone', sub: 'One third of the cylinder', pages: () => [
    { text: <>A cone with the same base and height as a cylinder. Pour it in: it fills only a <b>third</b>.</>, pic: <Fig t={1} r={3} h={5} cyl fill={1 / 3} w={240} /> },
    { text: <>Three cones fill the cylinder, so <b>V = 1/3πr²h</b>.</>, pic: <Fig t={1} r={3} h={5} /> },
    { text: <>r = 3, h = 5: the cylinder is 45π, the cone 45π ÷ 3 = 15π.</>, pic: <W><span><Fr>1/3</Fr> · 45π = 15π</span></W> },
    { text: <>r = 2, h = 6: the cylinder 24π, the cone 8π.</>, pic: <Fig t={1} r={2} h={6} /> },
  ] },
  // ——— Advanced ———
  { id: 'vo5', examples: [], vo: ['sphere'], plv: 2, part: 'advanced', title: 'The sphere', sub: 'Two thirds of a cylinder', pages: () => [
    { text: <>A sphere fits in a cylinder 2r high. It takes <b>two thirds</b> of it: 2/3 · πr² · 2r = <b>4/3 πr³</b>.</>, pic: <Fig t={2} r={3} h={6} cyl w={200} /> },
    { text: <>r = 3: 3³ = 27, 4/3 · 27 = 36. V = 36π.</>, pic: <W><span><Fr>4/3</Fr> · π · 27</span><span>= 36π</span></W> },
    { text: <>r = 6: 6³ = 216, 4/3 · 216 = 288. V = 288π.</>, pic: <Fig t={2} r={6} h={12} w={200} /> },
  ] },
  { id: 'vo6', examples: [], vo: ['findH'], plv: 2, part: 'advanced', title: 'Finding the height', sub: 'Work backwards', pages: () => [
    { text: <>A cylinder holds 36π and r = 3. Then 9π · h = 36π: <b>h = 36 ÷ 9 = 4</b>.</>, pic: <Fig t={0} r={3} h={4} hl="h = ?" /> },
    { text: <>Holds 50π, r = 5: 25h = 50, h = 2.</>, pic: <W><span>25π · h = 50π</span><span>h = 2</span></W> },
    { text: <>A cone holds 12π, r = 3: 1/3 · 9 · h = 12, 3h = 12, h = 4.</>, pic: <Fig t={1} r={3} h={4} hl="h = ?" /> },
  ] },
  { id: 'vo7', examples: [], vo: ['compare'], plv: 3, part: 'advanced', title: 'Which holds the most?', sub: 'Work out each one', pages: () => [
    { text: <>A cylinder r = 2, h = 3: 12π. A cone r = 3, h = 3: 9π. A sphere r = 2: 32/3 π ≈ 10.7π.</>, pic: <span className="inline-flex gap-2"><Fig t={0} r={2} h={3} w={110} /><Fig t={1} r={3} h={3} w={110} /><Fig t={2} r={2} h={4} w={100} /></span> },
    { text: <>The cylinder holds the most: 12π.</>, pic: <W><span>12π &gt; <Fr>32/3</Fr> π &gt; 9π</span></W> },
    { text: <>Same r and h? The cylinder always beats the cone, three times over.</>, pic: <Fig t={1} r={3} h={5} cyl w={240} /> },
  ] },
  { id: 'vo8', examples: [], vo: ['story'], plv: 3, part: 'advanced', title: 'Volume in real life', sub: 'Cans, cups and balls', pages: () => [
    { text: <>A soup can 8 cm wide and 10 cm tall: r = 4, V = 16π · 10 = 160π ≈ 503 cm³.</>, pic: <Fig t={0} r={4} h={10} dia /> },
    { text: <>A paper cup (a cone) r = 3 cm, h = 8 cm: 1/3 · 9π · 8 = 24π ≈ 75 cm³.</>, pic: <Fig t={1} r={3} h={8} /> },
    { text: <>A ball r = 6 cm: 4/3 π · 216 = 288π ≈ 905 cm³ of air.</>, pic: <Fig t={2} r={6} h={12} w={190} /> },
  ] },
];

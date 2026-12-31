"use client";

// (it. 1229) the lessons of Transformations, grade 8. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it
// with the questions of moModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { nn } from '../model/nlModel';
import { Moves } from '../model/moModel';
import type { Pt } from '../../operations/grade6/nlGeo';
import type { Move, MoveLook } from '../../operations/grade8/mvGeo';

const mv = (pts: readonly Pt[], m: Move) => function Pic(s: MoveLook) { return <Moves e={{ pts, m }} s={s} />; };
const T1: Pt[] = [[-5, 1], [-2, 1], [-5, 3]], R1: Pt[] = [[2, 1], [5, 1], [5, 3]], S1: Pt[] = [[2, 1], [4, 1], [2, 4]], K1: Pt[] = [[1, 2], [3, 1], [3, 2]], GO: MoveLook = { img: 1, go: 1, go2: 1 }, DONE: MoveLook = { ...GO, way: 1, lab2: 1 };
export const MO_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'mo1', examples: [], g8: ['slide'], plv: 0, part: 'basic', title: 'Slide', sub: 'A translation', pages: () => [
    { text: <>A triangle slides 6 to the right, and 4 down. Every corner goes the same way.</>, pic: <DrawMove<MoveLook> cues={[['slides', GO], ['corner', { way: 1 }]]} draw={mv(T1, { dx: 6, dy: -4 })} /> },
    { text: <>A was at negative 5, 1. To the right x gets greater: negative 5 plus 6 is 1. Down y gets less: 1 minus 4 is negative 3.</>, pic: <DrawMove<MoveLook> from={{ ...GO, way: 1 }} cues={[['less', { lab2: 1 }]]} draw={mv(T1, { dx: 6, dy: -4 })} />, work: [nn('x: −5 + 6 = <1>', 'plus'), nn('y: 1 − 4 = <−3>', 'minus'), nn('A[(−5, 1)] → A′<(1, −3)>', 'minus', true)] },
    { text: <>The new corner is called A prime. And such a slide is called a <b>translation</b>.</>, pic: <DrawMove<MoveLook> from={DONE} draw={mv(T1, { dx: 6, dy: -4 })} /> },
  ] },
  { id: 'mo2', examples: [], g8: ['over'], plv: 0, part: 'basic', title: 'Mirror', sub: 'A reflection', pages: () => [
    { text: <>Let the y-axis be a mirror. We fold the triangle over it. Each corner lands just as far on the other side.</>, pic: <DrawMove<MoveLook> cues={[['mirror', { mir: 1 }], ['fold', { img: 1, go: 1 }], ['corner', { way: 1 }]]} draw={mv(R1, { my: true })} /> },
    { text: <>A was at 2, 1. Now it is at negative 2, 1. Only x has got the other sign.</>, pic: <DrawMove<MoveLook> from={{ mir: 1, img: 1, go: 1, way: 1 }} cues={[['is', { lab2: 1 }]]} draw={mv(R1, { my: true })} />, work: [nn('A[(2, 1)] → A′<(−2, 1)>', 'is', true)] },
    { text: <>And over the x-axis? Then up and down change places, and y gets the other sign. This is a <b>reflection</b>.</>, pic: <DrawMove<MoveLook> from={{ mir: 1 }} cues={[['down', { img: 1, go: 1, way: 1, lab2: 1 }]]} draw={mv(R1, { mx: true })} />, work: [nn('A[(2, 1)] → A′<(2, −1)>', 'sign', true)] },
  ] },
  { id: 'mo3', examples: [], g8: ['half', 'quarter'], plv: 1, part: 'basic', title: 'Turn', sub: 'A rotation', pages: () => [
    { text: <>A turn needs a center. Let’s take the origin. The triangle turns 90 degrees counterclockwise, the other way from a clock.</>, pic: <DrawMove<MoveLook> cues={[['center', { cen: 1 }], ['turns', { img: 1, go: 1, way: 1 }]]} draw={mv(S1, { rot: 90 })} /> },
    { text: <>B was at 4, 1. Now it is at negative 1, 4. The two numbers have changed places, and the new x has got the other sign.</>, pic: <DrawMove<MoveLook> from={{ cen: 1, img: 1, go: 1, way: 1 }} cues={[['is', { lab2: 1 }]]} draw={mv(S1, { rot: 90 })} />, work: [nn('B[(4, 1)] → B′<(−1, 4)>', 'is'), nn('(x, y) → (−y, x)', 'sign', true)] },
    { text: <>And half a turn, 180 degrees? Every corner goes through the middle to the other side. Both signs change.</>, pic: <DrawMove<MoveLook> from={{ cen: 1 }} cues={[['half', { img: 1, go: 1, way: 1, lab2: 1 }]]} draw={mv(S1, { rot: 180 })} />, work: [nn('(x, y) → (−x, −y)', 'signs', true)] },
  ] },
  { id: 'mo4', examples: [], g8: ['which', 'keep'], plv: 0, part: 'basic', title: 'Which move was it?', sub: 'Look at the way it looks', pages: () => [
    { text: <>It looks the same way as before? Then it was a slide.</>, pic: <DrawMove<MoveLook> cues={[['slide', { ...GO, lab2: 1 }]]} draw={mv(T1, { dx: 6, dy: -3 })} />, work: [nn('the same way: ^a slide^', 'slide', true)] },
    { text: <>Left and right have changed places in it? Then it was a mirror. The letters go around the other way!</>, pic: <DrawMove<MoveLook> cues={[['mirror', { img: 1, go: 1, lab2: 1, mir: 1 }]]} draw={mv(R1, { my: true })} />, work: [nn('folded over: ^a mirror^', 'mirror', true)] },
    { text: <>It looks another way, but it is not folded over? Then it was a turn. In all three, no side gets longer and no angle bigger.</>, pic: <DrawMove<MoveLook> cues={[['turn', { img: 1, go: 1, lab2: 1, cen: 1 }]]} draw={mv(S1, { rot: 90 })} />, work: [nn('turned: ^a turn^', 'turn', true)] },
  ] },
  { id: 'mo5', examples: [], g8: ['times', 'stays'], plv: 1, part: 'basic', title: 'Grow', sub: 'A dilation', pages: () => [
    { text: <>Now the size changes. From the origin a line goes through each corner. The factor is 2, so each one moves out until it is twice as far.</>, pic: <DrawMove<MoveLook> cues={[['origin', { cen: 1 }], ['line', { way: 1 }], ['moves', { img: 1, go: 1 }]]} draw={mv(K1, { k: 2 })} /> },
    { text: <>B was at 3, 1. Both numbers are taken times 2: now it is at 6, 2.</>, pic: <DrawMove<MoveLook> from={{ cen: 1, way: 1, img: 1, go: 1 }} cues={[['times', { lab2: 1 }]]} draw={mv(K1, { k: 2 })} />, work: [nn('{2} · [(3, 1)] = <(6, 2)>', '6', true)] },
    { text: <>The sides are twice as long, but the angles have stayed. This is a <b>dilation</b>, the only one of the four that changes the size.</>, pic: <DrawMove<MoveLook> from={{ ...DONE, cen: 1 }} draw={mv(K1, { k: 2 })} />, work: [nn('sides: {2} times, angles: the same', 'stayed', true)] },
  ] },
  { id: 'mo6', examples: [], g8: ['same'], plv: 2, part: 'basic', title: 'Congruent or similar?', sub: 'Does the size change?', pages: () => [
    { text: <>Slide, mirror, turn, as often as you like: the triangles still fit exactly on each other. They are <b>congruent</b>.</>, pic: <DrawMove<MoveLook> cues={[['mirror', { mir: 1, img: 1, go: 1 }], ['fit', { mid: 1, go2: 1, lab2: 1 }]]} draw={mv(T1, { mx: true, dx: 6 })} />, work: [nn('same shape, same size: ^congruent^', 'congruent', true)] },
    { text: <>But with a dilation in between, only the shape stays. Then they are <b>similar</b>.</>, pic: <DrawMove<MoveLook> cues={[['dilation', { cen: 1, img: 1, go: 1 }], ['similar', { mid: 1, go2: 1, lab2: 1 }]]} draw={mv(K1, { k: 2, dx: -7, dy: -6 })} />, work: [nn('same shape, another size: ^similar^', 'similar', true)] },
  ] },
  // ——— Advanced ———
  { id: 'mo7', examples: [], g8: ['back'], plv: 2, part: 'advanced', title: 'The way back', sub: 'Undo a slide', pages: () => [
    { text: <>After a slide of 6 to the right and 4 down, A is at 1, negative 3. Where was it before? Let’s go back the same way.</>, pic: <DrawMove<MoveLook> cues={[['back', DONE]]} draw={mv([[1, -3], [4, -3], [1, -1]], { dx: -6, dy: 4 })} /> },
    { text: <>6 to the left, and 4 up: 1 minus 6 is negative 5, and negative 3 plus 4 is 1.</>, pic: <DrawMove<MoveLook> from={DONE} draw={mv([[1, -3], [4, -3], [1, -1]], { dx: -6, dy: 4 })} />, work: [nn('1 − 6 = −5', 'minus'), nn('−3 + 4 = 1', 'plus'), nn('<(1, −3)> → [(−5, 1)]', 'plus', true)] },
  ] },
  { id: 'mo8', examples: [], g8: ['rule'], plv: 2, part: 'advanced', title: 'Rules with x and y', sub: 'For every point at once', pages: () => [
    { text: <>x plus 6, y minus 4: that rule tells every point where to go. So 0, 0 goes to 6, negative 4.</>, pic: <DrawMove<MoveLook> cues={[['tells', DONE]]} draw={mv(T1, { dx: 6, dy: -4 })} />, work: [nn('(x, y) → (x + 6, y − 4)', 'tells', true)] },
    { text: <>A minus before x: a mirror, the y-axis. A minus before y: a mirror, the x-axis. A minus before both: half a turn.</>, pic: <DrawMove<MoveLook> from={{ cen: 1 }} cues={[['half', DONE]]} draw={mv(S1, { rot: 180 })} />, work: [nn('(−x, y), or (x, −y)', 'mirror'), nn('(−x, −y)', 'half', true)] },
    { text: <>And x and y both times 2? That is a dilation with the factor 2.</>, pic: <DrawMove<MoveLook> from={{ cen: 1 }} cues={[['dilation', DONE]]} draw={mv(K1, { k: 2 })} />, work: [nn('(x, y) → (2x, 2y)', 'dilation', true)] },
  ] },
  { id: 'mo9', examples: [], g8: ['factor', 'side'], plv: 2, part: 'advanced', title: 'Find the factor', sub: 'From two points, or two sides', pages: () => [
    { text: <>A dilation takes B from 3, 1 to 6, 2. How many times as far is that? 6 divided by 3 is 2.</>, pic: <DrawMove<MoveLook> from={{ cen: 1 }} cues={[['takes', DONE]]} draw={mv(K1, { k: 2 })} />, work: [nn('<6> ÷ [3] = {2}', 'divided', true)] },
    { text: <>With the factor a side is easy too: 5 inches become 10. And with the factor one half, 10 inches become 5.</>, pic: <DrawMove<MoveLook> from={{ ...DONE, cen: 1 }} draw={mv(K1, { k: 2 })} />, work: [nn('[5] · {2} = <10>', '10'), nn('[10] · {1/2} = <5>', 'half')] },
  ] },
  { id: 'mo10', examples: [], g8: ['two'], plv: 3, part: 'advanced', title: 'Two moves', sub: 'One after the other', pages: () => [
    { text: <>First over the x-axis. A goes from negative 5, 1 to negative 5, negative 1.</>, pic: <DrawMove<MoveLook> cues={[['x-axis', { mir: 1, img: 1, go: 1 }]]} draw={mv(T1, { mx: true, dx: 6 })} />, work: [nn('[(−5, 1)] → ~(−5, −1)~', 'to')] },
    { text: <>Then it slides 6 to the right, and A ends at 1, negative 1. The order can matter, so go one step at a time.</>, pic: <DrawMove<MoveLook> from={{ mir: 1, img: 1, go: 1 }} cues={[['slides', { mid: 1, go2: 1 }], ['ends', { lab2: 1 }]]} draw={mv(T1, { mx: true, dx: 6 })} />, work: [nn('~(−5, −1)~ → <(1, −1)>', 'ends', true)] },
  ] },
  { id: 'mo11', examples: [], g8: ['angle', 'stays'], plv: 3, part: 'advanced', title: 'Angles never change', sub: 'Whatever the move', pages: () => [
    { text: <>An angle of 40 degrees goes through a slide, a mirror, a turn. It is still 40 degrees.</>, pic: <DrawMove<MoveLook> cues={[['turn', { ...DONE, cen: 1 }]]} draw={mv(S1, { rot: 90 })} />, work: [nn('[40°] = <40°>', 'still', true)] },
    { text: <>And after a dilation with the factor 3? Its arms are longer, but it has turned no farther. 40 degrees again!</>, pic: <DrawMove<MoveLook> cues={[['dilation', { ...DONE, cen: 1 }]]} draw={mv(K1, { k: 2 })} />, work: [nn('not 3 · 40, only <40°>', 'again', true)] },
  ] },
  { id: 'mo12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: over the x-axis, and x changes. No! x stays on its place, and y changes.</>, pic: <SheetMove lines={['(3, 5) over the x-axis', '(−3, 5)']} cues={['over', 'changes', 'No']} bad={1} />, work: [nn('[(3, 5)] → <(3, −5)>', 'stays', true)] },
    { text: <>The second trap: a dilation with the factor 2, and somebody adds 2. But we take it times 2.</>, pic: <SheetMove lines={['factor 2: (3, 5)', '(3 + 2, 5 + 2) = (5, 7)']} cues={['dilation', 'adds', 'But']} bad={1} />, work: [nn('{2} · [(3, 5)] = <(6, 10)>', 'times', true)] },
    { text: <>And the third: the angles are the same, so somebody says congruent. But after a dilation the sides are longer!</>, pic: <SheetMove lines={['the angles are the same', 'so they are congruent']} cues={['angles', 'says', 'But']} bad={1} />, work: [nn('only ^similar^', 'longer', true)] },
  ] },
];

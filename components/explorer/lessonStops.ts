// How to use for Lessons (moved out of HowToUse.tsx, it. 335 — unchanged)

import { lessonsTour } from '../testing/lessons/lessonsTour';
import { all, one, byText, els, type Act, type Stop } from './tourHelpers';

// ---------------------------------------------------------------------------------------------------------------------
// (Julian, it. 323) How to use for Lessons: the same hand, balloon, voice and green words. The list (Start here, the
// ticks, Basic and Advanced), then a lesson opened for real: Learn (a picture, Next), the speaker, the three parts, Try it
// (the hand presses the right key), and the way back. Each stop puts the lessons where it needs them first (its intro);
// at the end the list is shown again
const lessonWait = (a: Act, ms: number) => a.wait(ms);
const toList = async (a: Act) => { if (lessonsTour.now?.open !== null && lessonsTour.now?.open !== undefined) { lessonsTour.close?.(); return lessonWait(a, 900); } return true; };
const toLesson = async (a: Act, i: number, part: 'learn' | 'try') => {
  if (lessonsTour.now?.open === i && lessonsTour.now.part === part) return true;
  lessonsTour.open?.(i, part);
  return lessonWait(a, 1300);
};
// (it. 324: any operation's lessons — by place, not by name: the n-th card, the Basic and Advanced sections)
const cards = () => all('[data-lesson-card]') as HTMLElement[];
const card = (n: number) => cards()[n] ?? null;
const sections = () => all('[data-lesson-card]').map(c => c.closest('section')).filter((x, i, a): x is HTMLElement => !!x && a.indexOf(x) === i);
const lastBasic = () => { const sec = sections()[0]; const cs = sec ? [...sec.querySelectorAll<HTMLElement>('[data-lesson-card]')] : []; return cs[cs.length - 1] ?? null; };
const firstAdvanced = () => sections()[1]?.querySelector<HTMLElement>('[data-lesson-card]') ?? null;
const startCard = () => one('[data-lesson-card] .bg-violet-500')?.closest('[data-lesson-card]') as HTMLElement | null ?? one('[data-lesson-card]');
export const LESSON_STOPS: Stop[] = [
  { find: () => els(one('[role="switch"][aria-label*="mode"]')),
    kid: 'These are the Lessons. Here you learn step by step, from the very beginning.',
    intro: a => toList(a),
    act: async a => a.point(one('[role="switch"][aria-label*="mode"]'), 0.5, 0.5) },
  { find: () => els(sections()[0]),
    kid: 'Each card is one lesson. Start with number one and go in order: each lesson is a little harder than the one before. The purple Start here shows where to go next.',
    intro: a => toList(a),
    act: async a => {
      // (it. 394) each shown as it is said
      if (!(await a.at(/number one/i))) return false;
      if (!(await a.point(card(0), 0.2, 0.5))) return false;
      if (!(await a.at(/harder/i))) return false;
      if (!(await a.point(lastBasic(), 0.2, 0.5))) return false;
      if (!(await a.at(/Start here/))) return false;
      return a.point(startCard(), 0.5, 0.75);
    } },
  { find: () => els(startCard()),
    kid: 'These buttons are the three parts: Learn, Show me and Try it. Press one to go straight to it. They turn green when you finish each part.',
    intro: a => toList(a),
    act: async a => a.point(startCard(), 0.5, 0.78) },
  { find: () => els(sections()[1]),
    get kid() { return `When Basic is done, Advanced has ${lessonsTour.advanced ?? 'decimal numbers, and numbers with a minus'}.`; },
    intro: async a => { if (!(await toList(a))) return false; firstAdvanced()?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return a.wait(700); },
    act: async a => a.point(firstAdvanced(), 0.3, 0.5) },
  { find: () => els(card(1)),
    kid: 'Let us open a lesson. Every lesson starts with Learn: a picture, and a few words about it.',
    intro: async a => { if (!(await toList(a))) return false; card(1)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return a.wait(700); },
    act: async a => {
      if (!(await a.point(card(1), 0.3, 0.45))) return false;
      if (!(await a.tap())) return false;
      lessonsTour.open?.(1, 'learn');
      return a.wait(1400);
    } },
  { find: () => els(one('[data-lesson-pic]'), one('[data-lesson-balloon]')),
    kid: 'Look at the picture and read the words, or listen to them. Then press Next for the next picture. Back goes back.',
    intro: a => toLesson(a, 1, 'learn'),
    act: async a => {
      if (!(await a.at(/press Next/i))) return false;
      if (!(await a.point(one('[data-lesson-next-page]')))) return false;
      if (!(await a.tap())) return false;
      one('[data-lesson-next-page]')?.click();
      if (!(await a.wait(1200))) return false;
      if (!(await a.at(/Back goes/))) return false;
      return a.point(one('[data-lesson-prev]'));
    } },
  { find: () => els(one('[data-lesson-balloon]')),
    kid: 'This speaker reads the words aloud. The little arrow next to it picks the voice.',
    intro: a => toLesson(a, 1, 'learn'),
    act: async a => a.point(one('[data-lesson-balloon] button[aria-label$="aloud"]')) },
  { find: () => els(one('[data-lesson-tab="Learn"]')?.parentElement as HTMLElement | null),
    kid: 'A lesson has three parts. Learn. Then Show me: I solve some examples for you, step by step. Then Try it: you solve them yourself!',
    intro: a => toLesson(a, 1, 'learn'),
    act: async a => {
      if (!(await a.at(/Learn\./))) return false;
      if (!(await a.point(one('[data-lesson-tab="Learn"]')))) return false;
      if (!(await a.at(/Show me/))) return false;
      if (!(await a.point(one('[data-lesson-tab="Show me"]')))) return false;
      if (!(await a.at(/Try it/))) return false;
      if (!(await a.point(one('[data-lesson-tab="Try it"]')))) return false;
      if (!(await a.tap())) return false;
      // (Try it shown on lesson 5 — two digits: after one key there is still more to do)
      lessonsTour.open?.(lessonsTour.tryAt ?? 4, 'try');
      return a.wait(1400);
    } },
  { find: () => els(one('[data-try-board]'), one('[data-try-keypad]') ?? one('[data-try-choices]')),
    get kid() { return `In Try it, the lit ${lessonsTour.tryWord ?? 'column'} is your turn. Press the right number on these keys. If it is wrong, I tell you why, and you try again.`; },
    intro: a => toLesson(a, lessonsTour.tryAt ?? 4, 'try'),
    act: async a => {
      // (it. 361: or the right choice — fractions' common denominator is pressed among buttons)
      const kp = one('[data-try-keypad]'), ch = one('[data-try-choices]');
      const key = kp ? [...kp.querySelectorAll<HTMLElement>('button')].find(b => b.textContent === (kp.dataset.expect ?? '')[0]) ?? null
        : ch ? ch.querySelectorAll<HTMLElement>('button')[Number(ch.dataset.expect ?? 0)] ?? null : null;
      if (!(await a.point(key))) return false;
      if (!(await a.at(/Press the right/i))) return false;
      if (!(await a.tap())) return false;
      key?.click();
      return a.wait(900);
    } },
  { find: () => els(byText(/Back to Lessons/i)),
    kid: 'When you are done, Back to Lessons takes you back to the list. Have fun learning!',
    intro: a => toLesson(a, lessonsTour.tryAt ?? 4, 'try'),
    act: async a => a.point(byText(/Back to Lessons/i)) },
];

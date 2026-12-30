"use client";

// (it. 800, Julian — mock-ups in the chat, style 1) The breadcrumb: Roadmap › 7th Grade › Slope & Lines, on the left
// under the title (it was on the right, in the tabs' place). Metal letters, no pills: Roadmap silver, the grade in its
// school's colour, the topic in its own (the one we are on — not a link). The grade goes back to the grade on the Roadmap,
// already open, as the browser's Back does; Roadmap to its first page, the three schools (it. 1196; askRoadmap: something running asks first). Under the pointer
// a link lights up, rises 1 px and a line grows under it from the left. A phone: "7th" (the word Grade folds away), a
// long topic ends in "…". Styles: globals.css .mx-crumbs
// (it. 804, Julian) moved to the top right, in the place of the "‹ 7th Grade" button (RoadmapButton), which it replaces:
// the two went to the same place. Under the title it was crowded
import { type CSSProperties, type ReactElement } from 'react';
import { askRoadmap } from './roadmapBack';
import { TOPIC_LABEL, gradeSuffix, useGrade, useTopic } from '../roadmap/grades';

// a colour as a metal: lighter on top, the colour in the middle, darker at the foot
const metal = (c: string): CSSProperties => ({ '--gr': `linear-gradient(180deg, color-mix(in srgb, ${c} 30%, #fff) 0%, ${c} 58%, color-mix(in srgb, ${c} 70%, #000) 100%)`, '--gl': `color-mix(in srgb, ${c} 55%, transparent)` } as CSSProperties);
const SCHOOL = (g: number) => (g <= 5 ? '#ef964e' : g <= 8 ? '#fb7185' : '#38bdf8');

export function GradePath({ label, color, hidden = false }: { label: string; color: string; hidden?: boolean }): ReactElement | null {
  const grade = useGrade();
  const topic = useTopic();
  if (!grade || hidden) return null;
  const here = topic ? TOPIC_LABEL[topic] : label;
  return (
    <nav aria-label="Breadcrumb" className="mx-crumbs">
      <button type="button" onClick={() => askRoadmap('road')} className="mx-crumb mx-crumb-road" title="Grades Roadmap" aria-label="Roadmap">
        {/* (it. 804) on a phone held upright the road's picture instead of the word: the title keeps its size */}
        <svg className="mx-crumb-ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#a9d2e6" strokeWidth="2.6" strokeLinecap="round"><path d="M4 19c3-1 4-4 7-5s5 0 7-4" /><circle cx="18" cy="6" r="2.2" fill="#a9d2e6" stroke="none" /><circle cx="4.5" cy="19" r="1.6" fill="#a9d2e6" stroke="none" /></svg>
        <span className="mx-crumb-rw">Roadmap</span>
      </button>
      <b aria-hidden="true">›</b>
      <button type="button" onClick={() => askRoadmap()} className="mx-crumb" style={metal(SCHOOL(grade))} title={`Back to ${grade}${gradeSuffix(grade)} Grade`}>
        <span>{grade}<span className="lowercase">{gradeSuffix(grade)}</span><span className="mx-crumb-word" data-roadmap-label>{' '}Grade</span></span>
      </button>
      {/* (it. 804) on a phone held upright the title already says it: there only Roadmap › 7th */}
      <span className="mx-crumb-tail"><b aria-hidden="true">›</b>
      <span aria-current="page" className="mx-crumb-here" style={metal(color)}><span>{here}</span></span></span>
    </nav>
  );
}

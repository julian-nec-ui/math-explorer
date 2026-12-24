"use client";

// (it. 662, Julian, macheta f113ff7b) The Grades Roadmap: the page after Sign in. The road with the three schools
// (Elementary 1–5, Middle 6–8, High 9–12), a ball travelling it; a school shows its grades, a grade its topics. A ready
// topic opens the app on it (/explorer?op=…&grade=…). Drawn by roadmapScript.ts; its styles: roadmap.css (under .rm).
// The header: the app's own user badge and Log out; the greeting after Sign in glides in here (WelcomeGlide)
import { useRouter } from 'next/navigation';
import { useEffect, useRef, type ReactElement } from 'react';
import { LogoutButton } from '../explorer/LogoutButton';
import { markFromRoadmap } from '../explorer/roadmapBack';
import { UserBadge } from '../explorer/UserBadge';
import { WelcomeGlide } from '../explorer/WelcomeGlide';
import { savedChoice, setGrade, setTopic } from './grades';
import { mountRoadmap } from './roadmapScript';
import '../ui/keys.css';
import './roadmap.css';

export function GradesRoadmap(): ReactElement {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { router.prefetch('/explorer'); }, [router]);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const was = savedChoice();
    // (it. 707) on the Roadmap: the app was not opened from it (yet) — see explorer/roadmapBack.tsx
    markFromRoadmap(false);
    return mountRoadmap(root, (op, grade, topic, replace) => {
      // (the grade chosen, for the app; the page fades out, then the app fades in)
      setGrade(grade, topic ?? op); setTopic(topic);
      root.style.transition = 'opacity 0.5s ease, filter 0.5s ease';
      root.style.opacity = '0'; root.style.filter = 'blur(3px)';
      // (it. 707) the app's entry right over the Roadmap's own (its Back extra entry, if there is one, becomes the app)
      markFromRoadmap(true);
      const url = `/explorer?op=${op}&grade=${grade}${topic ? `&topic=${topic}` : ''}`;
      window.setTimeout(() => { if (replace) router.replace(url); else router.push(url); }, 500);
    }, was.grade, was.op);
  }, [router]);
  return (
    <div ref={ref} className="rm">
      <WelcomeGlide />
      <div className="wrap">
        <div className="top">
          <span className="brand"><span className="bw">Learn</span><i className="bd" aria-hidden="true" /><span className="bw">Explain</span><i className="bd" aria-hidden="true" /><span className="bw">Explore</span></span>
          <span className="ml-auto flex items-center gap-3 phone:gap-2"><UserBadge /><LogoutButton /></span>
        </div>
        <h1>Roadmap</h1>
        <p className="sub">Choose your school, then your grade</p>
        <div className="crumbs" id="crumbs" />
        <div className="road" id="road" />
        <div className="grades" id="grades" />
        <div className="topics" id="topics" />
      </div>
    </div>
  );
}

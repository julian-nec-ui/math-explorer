"use client";

// (it. 803, Julian — mock-up in the chat) Learning has no explanation window standing open any more (desktop, tablet held
// sideways): the balloon and the voice say every step. "All steps" beside Explain to Me opens it — the whole worked
// solution, its "Done! …" last — and its own › closes it again (StepsWindow, shut while closed). The number: the steps
// said so far (0 before the first Explain to Me: the button faint). At the end of an explanation it glows twice — the
// summary is ready; it never opens by itself (the finished graph or board stays in sight). Where Learning never had the
// window (a phone, a tablet held upright) there is no button either (PageStyles.css .mx-allsteps)
import { type ReactElement } from 'react';

export function AllStepsButton({ count, done, open, onClick }: { count: number; done: number; open: boolean; onClick: () => void }): ReactElement {
  return (
    <button
      key={done}
      type="button"
      onClick={onClick}
      aria-expanded={open}
      title={open ? 'Close the list of all the steps' : 'See all the steps'}
      className={`mx-allsteps ${count ? '' : 'is-empty'} ${done ? 'is-done' : ''} ${open ? 'is-open' : ''}`}
    >
      <span>All steps</span><i>{count}</i>
    </button>
  );
}

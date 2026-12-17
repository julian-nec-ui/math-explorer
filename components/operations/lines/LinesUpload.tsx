"use client";

// (it. 837, Julian — mock-ups "Upload m & b") Slope & Lines, Draw line: lines from a file. The button under the equation
// opens a window that says how the file must look (three examples, the rules); Choose file reads it there and tells
// what will be drawn and what was left out (green / yellow / red); Draw puts the lines on the graph, the first one on the
// drums. Then, under the equation: « n / N » (the next line onto the drums) and ✕ (the file's lines off the graph)
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CloseX } from '@/components/ui/CloseX';
import { DIALOG_CANCEL, DIALOG_HOVER, DIALOG_YES_SOFT, TIGHT } from '../../testing/testUi';
import { readLinesFile, setUploaded, useUploaded, UP_KB, UP_MAX, type UpRead } from './linesUploadStore';

const M_C = '#22d3ee', B_C = '#f472b6';
const Mm = ({ children }: { children: ReactNode }) => <span style={{ color: M_C }}>{children}</span>;
const Bb = ({ children }: { children: ReactNode }) => <span style={{ color: B_C }}>{children}</span>;
const Code = ({ children }: { children: ReactNode }) => <pre className="mt-1 rounded-md bg-black/40 px-2 py-1.5 font-mono text-[0.8rem] leading-[1.45] text-zinc-100 whitespace-pre">{children}</pre>;

function Example({ n, title, note, children }: { n: number; title: string; note: string; children: ReactNode }): ReactElement {
  return (
    <div className="min-w-0">
      <div className="text-[0.72rem] text-zinc-400">{n}. {title}</div>
      <Code>{children}</Code>
      <div className="mt-0.5 text-[0.7rem] text-zinc-400 leading-snug">{note}</div>
    </div>
  );
}

function UploadWindow({ onClose, onDraw }: { onClose: () => void; onDraw: (r: UpRead, file: string) => void }): ReactElement {
  const input = useRef<HTMLInputElement>(null);
  const [got, setGot] = useState<{ file: string; r: UpRead } | null>(null);
  const closeFn = useRef(onClose);
  useEffect(() => { closeFn.current = onClose; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); closeFn.current(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const pick = async (f: File | undefined) => {
    if (!f) return;
    const text = f.size <= UP_KB * 1000 ? await f.text() : '';
    setGot({ file: f.name, r: readLinesFile(f.name, text, f.size) });
    if (input.current) input.current.value = '';
  };
  const warns = got?.r.notes.filter(n => n.kind === 'warn') ?? [], errs = got?.r.notes.filter(n => n.kind === 'error') ?? [];
  return createPortal(
    <div className="animate-backdrop-in fixed inset-0 z-[100] flex overflow-y-auto overscroll-contain p-4 max-sm:p-2 bg-black/60 backdrop-blur-[3px]" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="up-title" data-lines-upload
        className="animate-dialog-in relative m-auto w-full max-w-[33rem] rounded-2xl border border-[#4a5059] bg-linear-[160deg,#3b4048_0%,#272b32_38%,#1b1e23_75%,#14161a_100%] p-4 sm:p-5 text-zinc-200 text-[0.88rem] leading-relaxed shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(0,0,0,0.5),0_1.5rem_3rem_rgba(0,0,0,0.6),0_0_0_1px_rgba(0,0,0,0.4)]">
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-16 rounded-t-2xl bg-linear-[180deg,rgba(255,255,255,0.07)_0%,rgba(255,255,255,0)_100%]" />
        {/* (Julian: 10% smaller than the other windows' ✕ — 40 × 36) */}
        <CloseX corner onClick={onClose} className="mx-corner-sm" />
        <h2 id="up-title" className="relative pr-11 text-[1.1rem] sm:text-[1.25rem] font-black leading-tight text-[#c4b5fd]">Upload lines from a file</h2>
        <p className="relative mt-2">A <b className="text-white">.csv</b> or <b className="text-white">.txt</b> file. Each line of the graph is two whole numbers: <b><Mm>m</Mm></b> (the slope) first, then <b><Bb>b</Bb></b> (where the line starts on the y-axis).</p>
        <div className="relative mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
          <Example n={1} title="With a first row" note="2 lines"><span className="text-zinc-400">m,b</span>{'\n'}<Mm>2</Mm>,<Bb>1</Bb>{'\n'}<Mm>3</Mm>,<Bb>5</Bb></Example>
          <Example n={2} title="Without it" note="3 lines"><Mm>1</Mm>,<Bb>4</Bb>{'\n'}<Mm>4</Mm>,<Bb>0</Bb>{'\n'}<Mm>2</Mm>,<Bb>10</Bb></Example>
          <Example n={3} title="Many on one row" note="2 lines: always in pairs, m then b"><span className="text-zinc-400">m,b,m,b</span>{'\n'}<Mm>2</Mm>,<Bb>1</Bb>,<Mm>5</Mm>,<Bb>3</Bb></Example>
          {/* (it. 879, Julian) many on a row, without the first row, two rows */}
          <Example n={4} title="Many on a row, no first row" note="4 lines"><Mm>2</Mm>,<Bb>1</Bb>,<Mm>5</Mm>,<Bb>3</Bb>{'\n'}<Mm>1</Mm>,<Bb>6</Bb>,<Mm>4</Mm>,<Bb>2</Bb></Example>
        </div>
        <ul className="relative mt-3 list-disc pl-5 space-y-0.5 text-zinc-300">
          <li><Mm>m</Mm>: a whole number from 1 to 40. <Bb>b</Bb>: from 0 to 40 (with <Bb>b</Bb> = 0 the line starts at the origin, like <span className="font-serif italic">y</span> = 2<span className="font-serif italic">x</span>).</li>
          <li>The first row <span className="font-mono">m,b</span> is optional. Without it, the first number is <Mm>m</Mm>.</li>
          <li>Numbers on a row go in pairs. A number left alone at the end is not used.</li>
          <li>Commas, semicolons, spaces or tabs between numbers.</li>
          <li>At most {UP_MAX} lines are drawn.</li>
          <li>Files up to <b className="text-white">{UP_KB} KB</b>. A bigger file is not read.</li>
        </ul>
        {/* what the file gave: green — all good, yellow — drawn, something left out, red — a mistake, nothing drawn */}
        {got && (
          <div className="relative mt-3 space-y-2" aria-live="polite">
            {got.r.ok && <div className="rounded-lg border border-green-800 bg-green-950/60 px-3 py-2 text-green-300"><b className="text-green-200 break-all">{got.file}</b>: {got.r.lines.length} {got.r.lines.length === 1 ? 'line' : 'lines'} to draw.</div>}
            {warns.length > 0 && <div className="rounded-lg border border-yellow-800 bg-yellow-950/50 px-3 py-2 text-yellow-200 space-y-1">{warns.slice(0, 6).map((n, i) => <div key={i}>{n.text}</div>)}{warns.length > 6 && <div>… and {warns.length - 6} more.</div>}</div>}
            {errs.map((n, i) => <div key={i} className="rounded-lg border border-red-900 bg-red-950/60 px-3 py-2 text-red-300">{!got.r.ok && i === 0 && <b className="text-red-200 break-all">{got.file}: </b>}{n.text}</div>)}
          </div>
        )}
        <input ref={input} type="file" accept=".csv,.txt,text/csv,text/plain" className="hidden" onChange={e => void pick(e.target.files?.[0])} />
        <div className="relative mt-9 mr-[5px] flex flex-wrap justify-end gap-1.5 sm:gap-2">
          {/* (it. 885, Julian) Cancel grey (#839696), bevelled; Choose file exactly like Export PDF (its colour, its hover),
              with an upload sign as Export PDF has its own */}
          <button type="button" className={`${DIALOG_CANCEL} ${TIGHT} ${DIALOG_HOVER}`} onClick={onClose}>Cancel</button>
          <button type="button" className={`${DIALOG_YES_SOFT} ${TIGHT} ${DIALOG_HOVER} inline-flex items-center gap-1.5`} onClick={() => input.current?.click()}><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V4M7 9l5-5 5 5M5 20h14" /></svg>{got ? 'Choose another' : 'Choose file'}</button>
          {got?.r.ok && <button type="button" className={`${DIALOG_YES_SOFT} ${TIGHT} ${DIALOG_HOVER} min-w-[4.5rem]`} onClick={() => onDraw(got.r, got.file)}>Draw {got.r.lines.length === 1 ? 'the line' : `${got.r.lines.length} lines`}</button>}
        </div>
      </div>
    </div>,
    document.body,
  );
}

// under the equation: Upload m & b; with a file's lines on the graph, « n / N » and ✕
// (`legend`: a desktop / tablet — the file's lines listed under « / », each in its colour, a click puts it on the drums;
// a phone has no room for it: the dot of « n / N » and the bold line say which one it is)
export function LinesUploadControls({ m, b, disabled, setLine, legend = false, compact = false }: { m: number; b: number; disabled: boolean; setLine: (m: number, b: number) => void; legend?: boolean; compact?: boolean }): ReactElement {
  const up = useUploaded();
  const [open, setOpen] = useState(false);
  const at = up ? up.lines.findIndex(l => l.m === m && l.b === b) : -1;
  const go = (d: number) => {
    if (!up) return;
    const i = ((at < 0 ? (d > 0 ? -1 : 0) : at) + d + up.lines.length) % up.lines.length;
    setLine(up.lines[i].m, up.lines[i].b);
  };
  const arrow = 'flex items-center justify-center w-7 h-7 rounded-md border border-[#4c3a8a] bg-[#2a2147] text-[#ddd6fe] font-black text-[0.95rem] cursor-pointer hover:brightness-125 disabled:opacity-40 disabled:cursor-default';
  const icon = <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V4M7 9l5-5 5 5M5 20h14" /></svg>;
  const upBtn = 'whitespace-nowrap rounded-full border border-[#a78bfa] bg-[#a78bfa]/10 text-[#c4b5fd] cursor-pointer hover:bg-[#a78bfa]/20 disabled:opacity-40 disabled:cursor-default';
  // (a phone, a file's lines shown: Upload is its icon only, on the row of « n / N » ✕ — one row, the graph not pushed down)
  const short = compact && !!up;
  return (
    <div data-fit data-lines-up className={`${compact ? 'mt-0' : 'mt-3'} flex flex-col items-start gap-2`}>
      {!short && (
        // (it. 879, Julian: small letters, as in the equation — m in its cyan, b in its pink)
        <button type="button" disabled={disabled} onClick={() => setOpen(true)} className={`inline-flex items-center gap-1.5 px-3 py-1 text-[0.8rem] font-black ${upBtn}`}>
          {icon}Upload <Mm>m</Mm> and <Bb>b</Bb>
        </button>
      )}
      {up && (
        <div className="flex items-center gap-1" aria-label={`Lines from ${up.file}`}>
          {short && <button type="button" disabled={disabled} onClick={() => setOpen(true)} aria-label="Upload m and b" title="Upload m and b" className={`flex items-center justify-center w-7 h-7 mr-0.5 ${upBtn}`}>{icon}</button>}
          <button type="button" className={`${arrow} ${short ? 'w-6!' : ''}`} disabled={disabled} onClick={() => go(-1)} aria-label="The line before">‹</button>
          <span className={`inline-flex items-center gap-1 whitespace-nowrap ${short ? 'min-w-[2.6rem]' : 'min-w-[2.9rem]'} justify-center text-[0.85rem] font-black text-zinc-200 tabular-nums`}>
            <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: at >= 0 ? up.lines[at].color : '#52525b' }} />
            {at >= 0 ? at + 1 : '–'} / {up.lines.length}
          </span>
          <button type="button" className={`${arrow} ${short ? 'w-6!' : ''}`} disabled={disabled} onClick={() => go(1)} aria-label="The next line">›</button>
          <button type="button" disabled={disabled} onClick={() => setUploaded(null)} title={`Take ${up.file}'s lines off the graph`} aria-label="Take the file's lines off the graph"
            className="ml-0.5 flex items-center justify-center w-6 h-7 rounded-md border border-zinc-600 text-zinc-400 text-[0.9rem] cursor-pointer hover:text-zinc-100 hover:border-zinc-400 disabled:opacity-40 disabled:cursor-default">✕</button>
        </div>
      )}
      {up && legend && (
        <ul className="flex flex-col gap-0.5 text-[0.82rem] font-bold" aria-label={`The lines of ${up.file}`}>
          {up.lines.map((l, i) => (
            <li key={i}>
              <button type="button" disabled={disabled} onClick={() => setLine(l.m, l.b)} aria-current={i === at || undefined}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded px-1 cursor-pointer disabled:cursor-default ${i === at ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'}`}>
                <span className="inline-block w-2.5 h-[3px] rounded-full" style={{ background: l.color, opacity: i === at ? 1 : 0.6 }} />
                <span className="font-serif italic">y</span> = {l.m}<span className="font-serif italic">x</span> + {l.b}
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && <UploadWindow onClose={() => setOpen(false)} onDraw={(r, file) => { setUploaded({ file, lines: r.lines }); setLine(r.lines[0].m, r.lines[0].b); setOpen(false); }} />}
    </div>
  );
}

'use client';
// (it. 1241; its own file it. 1250, for every kind of test) the foot of Custom's card on the levels' drum: the last test kept, and the two keys of its own (reel/LevelReel.tsx `own`)
import { KeyWords } from '../../ui/KeyIcon';
import { SHOW_ME, START_TEST } from '../testUi';
import { timeSay, type CustomTest } from './customModel';

export const shieldFoot = (mine: readonly CustomTest[], open: (what: 'new' | 'list') => void) => ({
  words: mine.length ? <><span>The last one</span><b>{mine[0].name}</b><span>{mine[0].items.length} question{mine[0].items.length === 1 ? '' : 's'} · {timeSay(mine[0].time)}</span></> : <><span>Nothing here yet.</span><b>Build the first one.</b><span>It takes a minute or two.</span></>,
  keys: <>
    <button type="button" data-make className={START_TEST} onClick={() => open('new')}><KeyWords n="pencil" t="Build a test" /></button>
    <button type="button" data-my-tests className={SHOW_ME} disabled={!mine.length} onClick={() => open('list')}><KeyWords n="list" t={mine.length ? `My tests (${mine.length})` : 'My tests'} /></button></>,
});

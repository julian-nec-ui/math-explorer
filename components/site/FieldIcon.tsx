// (it. 676, Julian) The icons inside Sign in's / Sign up's fields: a realistic little person (glossy cyan metal: a ball
// for the head with a white gleam, shoulders lit on their edge) and a realistic gold key lying flat (the round bow with
// its hole, the shaft, two teeth; light on top, dark lower, a darker outline), each with a small shadow under it. No
// background. The field under the pointer or being typed in: the person a touch brighter (no glow), the key brighter
// with a soft gold glow (.site-ic in site.css). The same shapes as Sign in's link icons (LinkIcon: user, key)
import { useId, type ReactElement } from 'react';

export type FieldIconKind = 'user' | 'key';

export function FieldIcon({ kind }: { kind: FieldIconKind }): ReactElement {
  const id = useId().replace(/:/g, '');
  if (kind === 'user') return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="site-ic site-ic-user">
      <defs>
        <radialGradient id={`${id}h`} cx=".36" cy=".3" r=".75"><stop offset="0" stopColor="#ffffff" /><stop offset=".3" stopColor="#a5f3fc" /><stop offset=".7" stopColor="#0e9fbf" /><stop offset="1" stopColor="#075468" /></radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stopColor="#e6fdff" /><stop offset=".25" stopColor="#67e8f9" /><stop offset=".65" stopColor="#0b86a3" /><stop offset="1" stopColor="#05495a" /></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <path d="M7.5 44c1.2-9.6 8-15.2 16.5-15.2S39.3 34.4 40.5 44z" fill={`url(#${id}b)`} stroke="#04394a" strokeWidth=".9" />
      <path d="M12.5 40.5c1.6-5.6 6-8.6 11.5-8.6" stroke={`url(#${id}s)`} strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="24" cy="15.5" r="9.6" fill={`url(#${id}h)`} stroke="#04394a" strokeWidth=".9" />
      <ellipse cx="20.6" cy="11.6" rx="3.6" ry="2.4" fill="#fff" opacity=".7" transform="rotate(-30 20.6 11.6)" />
    </svg>
  );
  return (
    <svg aria-hidden="true" viewBox="2 13 44 22" className="site-ic site-ic-key">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff7d1" /><stop offset=".22" stopColor="#ffd966" /><stop offset=".5" stopColor="#d9a11a" /><stop offset=".72" stopColor="#9c6b06" /><stop offset="1" stopColor="#f2c94c" /></linearGradient>
        <radialGradient id={`${id}r`} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#fffbe6" /><stop offset=".35" stopColor="#ffd24d" /><stop offset=".75" stopColor="#b37d0a" /><stop offset="1" stopColor="#6e4c05" /></radialGradient>
        <linearGradient id={`${id}o`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2a05" /><stop offset="1" stopColor="#8a6210" /></linearGradient>
      </defs>
      <rect x="20" y="21" width="25" height="6" rx="1.6" fill={`url(#${id}g)`} stroke="#6b4a06" strokeWidth=".8" />
      <path d="M35 27h3.6v5.4h-3.6zM40.6 27h3.4v3.6h-3.4z" fill={`url(#${id}g)`} stroke="#6b4a06" strokeWidth=".8" strokeLinejoin="round" />
      <rect x="21" y="21.8" width="22.5" height="1.3" rx=".6" fill="#fffbe6" opacity=".75" />
      <circle cx="13" cy="24" r="10" fill={`url(#${id}r)`} stroke="#6b4a06" strokeWidth=".9" />
      <circle cx="13" cy="24" r="7.6" fill="none" stroke="#fff3bf" strokeOpacity=".55" strokeWidth="1" />
      <circle cx="11" cy="24" r="3.3" fill={`url(#${id}o)`} stroke="#5a3e04" strokeWidth=".6" />
      <path d="M6.4 19.2a8 8 0 0 1 7.4-4.1" stroke="#fffde8" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".9" />
    </svg>
  );
}

"use client";

// (it. 544, Julian) Who is signed in, beside Log out: a metallic dark disc with the name's first letter in the title's
// green metal, a teal ring round it, and the name. Only a hover (a little brighter, the ring glows); a click does nothing.
// On a phone the disc alone. Styles: .mx-user… in app/globals.css. Right after signing in it is hidden while
// "Welcome, …!" glides into it (WelcomeGlide, html[data-welcome])
import { useEffect, useState, type ReactElement } from 'react';
import { signedIn } from '@/lib/accounts';

export function UserBadge(): ReactElement | null {
  const [user, setUser] = useState<string | null>(null);
  useEffect(() => { setUser(signedIn()); }, []);
  if (!user) return null;
  return (
    <span data-user className="mx-user" title={`Signed in as ${user}`}>
      <span data-user-ring className="mx-user-ring"><span className="mx-user-ini">{user.slice(0, 1).toUpperCase()}</span></span>
      <span data-user-name className="mx-user-name phone:hidden">{user}</span>
    </span>
  );
}

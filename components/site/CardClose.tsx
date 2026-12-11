"use client";

// (it. 537, Julian) The red ✕ of the windows that open from Sign in (Sign up, Forgot your username / password,
// Privacy note): at the card's corner like every other window — back to Sign in. The page sits inside the card's
// padding (and .site-swap keeps a translate, so it is the ✕'s frame): pulled back out by that padding.
// (it. 628) its place pulled out of the card's padding: .mx-card-close (app/globals.css), also on a touch screen
// (where every ✕ sits in the window's corner)
// (it. 560) `onClick`: something else than going back to Sign in (Contact us: the thank-you closes)
import { useRouter } from 'next/navigation';
import type { ReactElement } from 'react';
import { CloseX } from '@/components/ui/CloseX';

export function CardClose({ onClick }: { onClick?: () => void } = {}): ReactElement {
  const router = useRouter();
  return <CloseX onClick={onClick ?? (() => router.push('/'))} className="mx-card-close" />;
}

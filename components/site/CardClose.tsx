"use client";

// (it. 537, Julian) The red ✕ of the windows that open from Sign in (Sign up, Forgot your username / password,
// Privacy note): at the card's corner like every other window — back to Sign in. The page sits inside the card's
// padding (and .site-swap keeps a translate, so it is the ✕'s frame): pulled back out by that padding.
// (it. 560) `onClick`: something else than going back to Sign in (Contact us: the thank-you closes)
import { useRouter } from 'next/navigation';
import type { ReactElement } from 'react';
import { CloseX } from '@/components/ui/CloseX';

export function CardClose({ onClick }: { onClick?: () => void } = {}): ReactElement {
  const router = useRouter();
  return <CloseX onClick={onClick ?? (() => router.push('/'))} className="top-[calc(7px-1.25rem)]! right-[calc(7px-1.25rem)]! sm:top-[calc(7px-1.5rem)]! sm:right-[calc(7px-1.5rem)]!" />;
}

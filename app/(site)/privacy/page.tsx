"use client";

import { useEffect, type ReactElement } from 'react';
import { useRouter } from 'next/navigation';
import { SiteLink, Title } from '@/components/site/fields';
import { CloseX } from '@/components/ui/CloseX';

// (it. 516) Privacy note — a first text, to be completed
// (it. 523, Julian) A red ✕ at the top right and a click outside the card both go back to sign in
export default function PrivacyPage(): ReactElement {
  const router = useRouter();
  useEffect(() => {
    const out = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || t.closest('.site-card') || t.closest('header, nav, a, button')) return;
      router.push('/');
    };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  }, [router]);
  return (
    <div className="text-[0.9rem] leading-relaxed text-zinc-300 space-y-3">
      {/* (it. 525, Julian) at the card's corner like every other window: the page sits inside the card's padding (and
          .site-swap keeps a translate, so it is the ✕'s frame) — pulled back out by that padding */}
      <CloseX onClick={() => router.push('/')} className="top-[calc(7px-1.25rem)]! right-[calc(7px-1.25rem)]! sm:top-[calc(7px-1.5rem)]! sm:right-[calc(7px-1.5rem)]!" />
      <Title>Privacy note</Title>
      <p>Math Explorer is made for children. We keep as little as we can: your username, your email and a fingerprint of
        your password — never the password itself.</p>
      <p>Your progress in lessons and tests stays in your browser, on your device.</p>
      <p>We don’t show ads and we don’t sell or share anything about you.</p>
      <p className="text-zinc-500 text-[0.8rem]">This is a first version of the note; it will be completed.</p>
      <SiteLink href="/">Back to sign in</SiteLink>
    </div>
  );
}

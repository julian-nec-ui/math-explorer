"use client";

import type { ReactElement } from 'react';
import { SiteLink, Title } from '@/components/site/fields';
import { CardClose } from '@/components/site/CardClose';
import { useOutsideBack } from '@/components/site/useOutsideBack';

// (it. 516) Privacy note — a first text, to be completed
// (it. 523, Julian) A red ✕ at the top right and a click outside the card both go back to sign in
export default function PrivacyPage(): ReactElement {
  useOutsideBack();
  return (
    <div className="text-[0.9rem] leading-relaxed text-zinc-300 space-y-3">
      <CardClose />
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

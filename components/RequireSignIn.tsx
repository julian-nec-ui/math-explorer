"use client";

// (it. 547, Julian) The app's own pages (/explorer, /flow) only for someone signed in: anyone else — say, the address
// typed straight into the browser — is sent to Sign in (replace: Back doesn't return here). Nothing of the page is drawn
// before the check. (A static site: this keeps people out of the way, it isn't a server's lock — see NOTES §security)
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { signedIn } from '@/lib/accounts';

export function RequireSignIn({ children }: { children: ReactNode }): ReactElement | null {
  const router = useRouter();
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (signedIn()) setOk(true);
    else router.replace('/');
  }, [router]);
  return ok ? <>{children}</> : null;
}

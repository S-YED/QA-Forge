'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

// Resolved once per sign-in and shared across components.
let cached: boolean | null = null;
let inflight: Promise<boolean> | null = null;
let listening = false;

export async function resolveDemoMode(): Promise<boolean> {
  if (!listening) {
    listening = true;
    // The answer belongs to whoever is signed in. A demo visitor who signs up from the banner stays in the
    // same page session, and used to keep the demo's answer, so their real account behaved like the demo.
    // ponytail: a check still in flight at sign-out can write the old answer back; add a sign-in counter if that shows up.
    createClient().auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') cached = null;
    });
  }
  if (cached !== null) return cached;
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        cached = false;
        return false;
      }
      const { data } = await supabase
        .from('profiles')
        .select('is_demo')
        .eq('id', user.id)
        .single();
      cached = Boolean(data?.is_demo);
      return cached;
    } catch {
      cached = false;
      return false;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

/** Leave the shared demo account first, or the sign-up page would still be signed in as demo. */
export async function leaveDemoForSignUp(push: (href: string) => void): Promise<void> {
  await createClient().auth.signOut();
  push('/login?view=sign_up');
}

/** Returns true when signed in as the read-only demo account. */
export function useDemoMode(): boolean {
  const [isDemo, setIsDemo] = useState<boolean>(cached ?? false);
  useEffect(() => {
    let mounted = true;
    resolveDemoMode().then((v) => {
      if (mounted) setIsDemo(v);
    });
    return () => {
      mounted = false;
    };
  }, []);
  return isDemo;
}

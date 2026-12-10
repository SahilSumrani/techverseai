import React from 'react';
import { ClerkDegraded, ClerkFailed, ClerkLoading, ClerkProvider, Show, SignIn, UserButton, useAuth, useClerk } from '@clerk/react';
import { AlertTriangle, LoaderCircle } from 'lucide-react';
import { getActiveSupabaseClient, setClerkTokenProvider } from '../services/queryService';

const env = (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env;
const clerkPublishableKey = env.VITE_CLERK_PUBLISHABLE_KEY;

type Portal = 'admin' | 'employee';
export const AdminClerkGate: React.FC<{ children: React.ReactNode; portal?: Portal; username?: string }> = ({ children, portal = 'admin', username }) => {
  if (!clerkPublishableKey) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 text-slate-900">
        <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-700">TechVerse AI workspace</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">Workspace sign-in is being set up</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">Please contact the workspace owner to finish setup. Your account details are safe.</p>
        </section>
      </main>
    );
  }

  return (
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <ClerkLoading>
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 text-slate-900">
          <section role="status" className="flex w-full max-w-md flex-col items-center rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <LoaderCircle aria-hidden="true" className="h-7 w-7 animate-spin text-blue-600" />
            <h1 className="mt-4 text-lg font-semibold">Opening your {portal === 'admin' ? 'admin' : 'employee'} workspace</h1>
            <p className="mt-2 text-sm text-slate-500">Getting things ready…</p>
          </section>
        </main>
      </ClerkLoading>
      <ClerkDegraded>
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 text-slate-900">
          <section role="status" className="w-full max-w-md rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm">
            <AlertTriangle aria-hidden="true" className="mx-auto h-7 w-7 text-amber-600" />
            <h1 className="mt-4 text-lg font-semibold">Sign-in service is reconnecting</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">Your workspace is safe. Please try again in a moment.</p>
            <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Refresh page</button>
          </section>
        </main>
      </ClerkDegraded>
      <ClerkFailed>
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 text-slate-900">
          <section role="alert" className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
            <AlertTriangle aria-hidden="true" className="mx-auto h-7 w-7 text-rose-600" />
            <h1 className="mt-4 text-lg font-semibold">We couldn’t open your workspace</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">Please try again. If the problem continues, contact the workspace owner.</p>
            <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Try again</button>
          </section>
        </main>
      </ClerkFailed>
      <Show when="signed-out">
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-900">
          <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_20px_60px_-30px_rgba(15,23,42,.25)] sm:p-9">
            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-700">TechVerse AI · {portal === 'admin' ? 'Admin workspace' : 'Employee workspace'}</p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight">Sign in to continue</h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">{portal === 'admin' ? 'Use your authorized workspace account.' : 'Use the account invited by your workspace owner. First-time access starts from your invitation email.'} You’ll go straight to your dashboard.</p>
            </div>
            <SignIn routing="hash" withSignUp={false} forceRedirectUrl={portal === 'admin' ? '/admindashboard' : '/employee'} />
          </section>
        </main>
      </Show>
      <Show when="signed-in">
        <ClerkAdminWorkspace key={`${portal}:${username ?? ''}`} portal={portal} username={username}>{children}</ClerkAdminWorkspace>
      </Show>
    </ClerkProvider>
  );
};

const ClerkAdminWorkspace: React.FC<{ children: React.ReactNode; portal: Portal; username?: string }> = ({ children, portal, username }) => {
  const { getToken, isLoaded, userId } = useAuth();
  const clerk = useClerk();
  const [state, setState] = React.useState<'loading' | 'ready' | 'denied'>('loading');
  const [message, setMessage] = React.useState('');

  React.useEffect(() => {
    if (!isLoaded) return;
    let alive = true;
    setClerkTokenProvider(() => getToken());
    void (async () => {
      try {
        const client = getActiveSupabaseClient();
        if (!client) throw new Error('Supabase data service is not configured.');
        const { data, error } = await client.rpc('techverse_claim_current_member', { p_username: username ?? null });
        if (error) throw error;
        const member = data as { username?: string; role?: string; active?: boolean } | null;
        if (!member?.active || !member.username || !member.role) throw new Error('unlinked');
        const expectedPortal = member.role === 'owner' || member.role === 'admin' ? 'admin' : 'employee';
        const canonical = `/${expectedPortal === 'admin' ? 'admindashboard' : 'employee'}/${encodeURIComponent(member.username)}`;
        if (alive && (portal !== expectedPortal || username !== member.username)) {
          window.history.replaceState({}, '', canonical);
          window.dispatchEvent(new PopStateEvent('popstate'));
        }
        if (alive) setState('ready');
      } catch (cause) {
        if (!alive) return;
        console.error('Could not verify the signed-in workspace account:', cause);
        setMessage('This email does not have an active TechVerse workspace yet. Accept your invitation first, or ask the workspace owner to send one.');
        setState('denied');
      }
    })();
    return () => { alive = false; setClerkTokenProvider(null); };
  }, [getToken, isLoaded, userId, portal, username]);

  if (state === 'loading') {
    return <main className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600"><LoaderCircle className="mr-3 h-5 w-5 animate-spin" />Opening your workspace…</main>;
  }
  if (state === 'denied') return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 text-slate-900"><section className="max-w-lg rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm"><AlertTriangle className="mx-auto h-8 w-8 text-amber-600"/><h1 className="mt-4 text-xl font-semibold">You’re not invited yet</h1><p className="mt-2 text-sm leading-6 text-slate-600">{message}</p><a href="mailto:contact@techverseai.tech?subject=TechVerse%20workspace%20access" className="mt-5 inline-flex rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">Contact the owner</a><button type="button" onClick={() => void clerk.signOut()} className="ml-3 mt-5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700">Sign out</button></section></main>;

  return <div className="min-h-screen bg-slate-50">
    <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-7">
      <p className="text-sm font-semibold text-slate-900">TechVerse AI {portal === 'admin' ? 'admin' : 'employee'} workspace</p>
      <UserButton />
    </div>
    {children}
  </div>;
};

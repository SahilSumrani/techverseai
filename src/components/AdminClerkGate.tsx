import React from 'react';
import { ClerkDegraded, ClerkFailed, ClerkLoading, ClerkProvider, Show, SignIn, UserButton } from '@clerk/react';
import { AlertTriangle, LoaderCircle } from 'lucide-react';

const env = (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env;
const clerkPublishableKey = env.VITE_CLERK_PUBLISHABLE_KEY;

export const AdminClerkGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (!clerkPublishableKey) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 text-slate-900">
        <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-700">Admin sign-in setup</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">Clerk is not configured yet</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">Add your Clerk publishable key as <code className="rounded bg-slate-100 px-1.5 py-1 text-slate-800">VITE_CLERK_PUBLISHABLE_KEY</code> in the local and production environment, then redeploy. The secret key must stay server-side and is not used in this browser app.</p>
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
            <h1 className="mt-4 text-lg font-semibold">Loading admin sign-in</h1>
            <p className="mt-2 text-sm text-slate-500">Connecting to the secure sign-in service…</p>
          </section>
        </main>
      </ClerkLoading>
      <ClerkDegraded>
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 text-slate-900">
          <section role="status" className="w-full max-w-md rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm">
            <AlertTriangle aria-hidden="true" className="mx-auto h-7 w-7 text-amber-600" />
            <h1 className="mt-4 text-lg font-semibold">Sign-in service is reconnecting</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">The admin workspace is protected while Clerk reconnects. Please refresh this page in a moment.</p>
            <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Refresh page</button>
          </section>
        </main>
      </ClerkDegraded>
      <ClerkFailed>
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 text-slate-900">
          <section role="alert" className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
            <AlertTriangle aria-hidden="true" className="mx-auto h-7 w-7 text-rose-600" />
            <h1 className="mt-4 text-lg font-semibold">Admin sign-in is unavailable</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">The secure sign-in service could not load. Check that the Clerk domain and its DNS records are verified, then try again.</p>
            <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Try again</button>
          </section>
        </main>
      </ClerkFailed>
      <Show when="signed-out">
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-900">
          <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_20px_60px_-30px_rgba(15,23,42,.25)] sm:p-9">
            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-700">TechVerse AI · Admin</p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight">Sign in to the admin workspace</h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">Use your authorized Clerk account. Supabase will continue to verify access to leads, team, tasks, and payroll.</p>
            </div>
            <SignIn routing="hash" forceRedirectUrl="/admin" />
          </section>
        </main>
      </Show>
      <Show when="signed-in">
        <div className="min-h-screen bg-slate-50">
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-7">
            <div>
              <p className="text-sm font-semibold text-slate-900">Clerk identity verified</p>
              <p className="mt-0.5 text-xs text-slate-500">Sign in with your existing Supabase admin account to load protected workspace data.</p>
            </div>
            <UserButton />
          </div>
          {children}
        </div>
      </Show>
    </ClerkProvider>
  );
};

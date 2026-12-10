import React from 'react';
import { ClerkProvider, Show, SignIn, UserButton } from '@clerk/react';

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
      <Show when="signed-out">
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-900">
          <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_20px_60px_-30px_rgba(15,23,42,.25)] sm:p-9">
            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-700">TechVerse AI · Admin</p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight">Sign in to the admin workspace</h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">Use your authorized Clerk account. Supabase will continue to verify access to leads, team, tasks, and payroll.</p>
            </div>
            <SignIn routing="hash" />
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

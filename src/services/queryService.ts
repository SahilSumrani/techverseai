import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface ContactQuery {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  source?: string;
  date: string;
  status: 'new' | 'contacted' | 'resolved';
}

type NewContactQuery = Omit<ContactQuery, 'id' | 'date' | 'status'>;

const env = (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env;
const SUPABASE_URL = env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = env.VITE_SUPABASE_PUBLISHABLE_KEY;

let clerkToken: (() => Promise<string | null>) | null = null;
export const supabaseClient: SupabaseClient | null = SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      accessToken: async () => clerkToken?.() ?? null,
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    })
  : null;
export const clerkSupabaseClient = supabaseClient;

export function setClerkTokenProvider(provider: (() => Promise<string | null>) | null): void {
  clerkToken = provider;
}

export function getActiveSupabaseClient(): SupabaseClient | null {
  return supabaseClient;
}

export async function getActiveAccessToken(): Promise<string | null> {
  return clerkToken ? clerkToken() : null;
}

function getSupabase(): SupabaseClient {
  const client = getActiveSupabaseClient();
  if (!client) {
    throw new Error('Supabase is not configured. Add the project URL and publishable key to the deployment environment.');
  }
  return client;
}

async function isAdmin(): Promise<boolean> {
  const { data, error } = await getSupabase().rpc('is_techverse_admin');
  if (error) throw error;
  return data === true;
}

export const getStoredQueries = async (): Promise<ContactQuery[]> => {
  const { data, error } = await getSupabase()
    .from('contact_queries')
    .select('id, name, phone, email, subject, message, source, date, status')
    .order('date', { ascending: false });

  if (error) throw error;
  return (data ?? []) as ContactQuery[];
};
export const saveQuery = async (query: NewContactQuery): Promise<ContactQuery> => {
  const normalized = {
    name: query.name.trim(),
    phone: query.phone.trim(),
    email: query.email.trim(),
    subject: query.subject.trim(),
    message: query.message.trim(),
    source: query.source?.trim() || null
  };

  const { data, error } = await getSupabase()
    .from('contact_queries')
    .insert(normalized)
    .select('id, name, phone, email, subject, message, source, date, status')
    .single();

  if (error) throw error;
  return data as ContactQuery;
};

export const updateQueryStatus = async (
  id: string,
  status: ContactQuery['status']
): Promise<ContactQuery[]> => {
  const { error } = await getSupabase()
    .from('contact_queries')
    .update({ status })
    .eq('id', id);

  if (error) throw error;
  return getStoredQueries();
};

export const deleteQuery = async (id: string): Promise<ContactQuery[]> => {
  const { error } = await getSupabase()
    .from('contact_queries')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return getStoredQueries();
};

export const isAuthenticated = async (): Promise<boolean> => {
  try {
    return await isAdmin();
  } catch {
    return false;
  }
};

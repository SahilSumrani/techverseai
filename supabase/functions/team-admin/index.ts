import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('APP_ORIGIN') ?? 'https://www.techverseai.in',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const publishable = Deno.env.get('SUPABASE_PUBLISHABLE_KEY') ?? Deno.env.get('SUPABASE_ANON_KEY');
  const secret = Deno.env.get('SUPABASE_SECRET_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !publishable || !secret) return json({ error: 'Server function is not configured.' }, 500);

  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'Sign in required.' }, 401);
  const userClient = createClient(url, publishable, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false } });
  const [{ data: isManager, error: roleError }, { data: verifiedEmail, error: emailError }, { data: callerRole, error: callerRoleError }] = await Promise.all([
    userClient.rpc('is_techverse_manager'),
    userClient.rpc('techverse_current_email'),
    userClient.rpc('techverse_current_role'),
  ]);
  if (roleError || emailError || callerRoleError || !verifiedEmail) return json({ error: 'Your session is invalid. Please sign in again.' }, 401);
  if (!isManager) return json({ error: 'Administrator access required.' }, 403);

  const adminClient = createClient(url, secret, { auth: { persistSession: false } });

  let input: { action?: string; email?: string; username?: string; full_name?: string; title?: string; department?: string; recipient_id?: string; subject?: string; message?: string };
  try { input = await request.json(); } catch { return json({ error: 'Invalid request data.' }, 400); }
  if (input.action === 'email') {
    const recipientId = input.recipient_id?.trim() ?? '';
    const subject = input.subject?.trim() ?? '';
    const message = input.message?.trim() ?? '';
    if (!recipientId || subject.length < 1 || subject.length > 180 || message.length < 1 || message.length > 5000) {
      return json({ error: 'Invalid email content or recipient.' }, 400);
    }
    const { data: member, error: memberError } = await adminClient.from('company_members')
      .select('email, full_name').eq('user_id', recipientId).eq('active', true).single();
    if (memberError || !member) return json({ error: 'Active employee not found.' }, 404);
    const resendKey = Deno.env.get('RESEND_API_KEY');
    const from = Deno.env.get('EMAIL_FROM');
    if (!resendKey || !from) return json({ sent: false, configured: false });
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [member.email],
        subject,
        text: `Hi ${member.full_name},\n\n${message}\n\nTechVerse AI Team`,
      }),
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error('Email provider rejected a team notification:', response.status, detail.slice(0, 500));
      return json({ error: 'Email provider could not deliver this message. Check sender verification and provider logs.' }, 502);
    }
    return json({ sent: true, configured: true });
  }
  if (input.action !== 'invite') return json({ error: 'Unsupported action.' }, 400);
  const email = input.email?.trim().toLowerCase() ?? '';
  const requestedUsername = input.username?.trim().toLowerCase() ?? '';
  const fullName = input.full_name?.trim() ?? '';
  const usernameFrom = (value: string) => {
    let base = value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 23);
    if (base.length < 2) base = `employee_${base || 'team'}`;
    return base;
  };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || fullName.length < 1 || fullName.length > 120 || (requestedUsername && !/^[a-z0-9][a-z0-9_-]{1,29}$/.test(requestedUsername))) {
    return json({ error: 'Enter a valid work email and full name. Check the workspace username format.' }, 400);
  }

  const clerkSecret = Deno.env.get('CLERK_SECRET_KEY');
  if (!clerkSecret) return json({ error: 'Clerk invitations are not configured on the server.' }, 500);
  const { data: existing, error: emailMatchError } = await adminClient.from('company_members')
    .select('user_id, email, username, full_name, title, department, role, active, invitation_status, clerk_user_id, clerk_invitation_id')
    .ilike('email', email).limit(1).maybeSingle();
  if (emailMatchError) return json({ error: 'Could not check for an existing team invitation.' }, 500);
  if (existing && requestedUsername && existing.username.toLowerCase() !== requestedUsername) {
    return json({ error: `This teammate already has the workspace link /${existing.role === 'employee' ? 'employee' : 'admindashboard'}/${existing.username}. Keep that username to preserve their account and data.` }, 409);
  }
  if (existing?.clerk_user_id) return json({ error: 'That profile is already linked to a Clerk account.' }, 409);
  if (existing && existing.role !== 'employee' && callerRole !== 'owner') {
    return json({ error: 'Only the owner can invite an existing owner or admin profile.' }, 403);
  }

  let memberId: string;
  let insertedNewProfile = false;
  let username = existing?.username ?? usernameFrom(requestedUsername || fullName);
  const priorProfile = existing ? { active: existing.active, invitation_status: existing.invitation_status, clerk_invitation_id: existing.clerk_invitation_id } : null;
  if (existing) {
    if (existing.invitation_status === 'pending' && existing.clerk_invitation_id) return json({ error: 'A Clerk invitation is already pending for this profile.' }, 409);
    const { data: updated, error: updateError } = await adminClient.from('company_members').update({
      active: false, invitation_status: 'pending', clerk_invitation_id: null, updated_at: new Date().toISOString(),
    }).eq('user_id', existing.user_id).select('user_id').single();
    if (updateError || !updated) return json({ error: 'Could not prepare the existing team profile for its Clerk invitation.' }, 500);
    memberId = updated.user_id;
  } else {
    let available = false;
    const base = username;
    for (let suffix = 1; suffix <= 1000; suffix += 1) {
      const candidate = suffix === 1 ? base : `${base.slice(0, 30 - String(suffix).length - 1)}_${suffix}`;
      const { data: collision, error: collisionError } = await adminClient.from('company_members')
        .select('user_id').eq('username', candidate).limit(1).maybeSingle();
      if (collisionError) return json({ error: 'Could not prepare a unique workspace link. Please try again.' }, 500);
      if (!collision) { username = candidate; available = true; break; }
    }
    if (!available) return json({ error: 'Could not create a unique workspace link. Contact the workspace owner.' }, 409);
    const { data: member, error: memberError } = await adminClient.from('company_members').insert({
      email, username, full_name: fullName,
      title: input.title?.trim() ?? '', department: input.department?.trim() ?? '',
      role: 'employee', active: false, invitation_status: 'pending',
    }).select('user_id').single();
    if (memberError || !member) return json({ error: 'Could not create the pending team profile. Check the migration and username.' }, 500);
    memberId = member.user_id;
    insertedNewProfile = true;
  }

  const portal = existing && (existing.role === 'owner' || existing.role === 'admin') ? 'admindashboard' : 'employee';
  const redirectTo = `${Deno.env.get('APP_ORIGIN') ?? 'https://www.techverseai.in'}/${portal}/${encodeURIComponent(username)}`;
  const clerkResponse = await fetch('https://api.clerk.com/v1/invitations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${clerkSecret}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email_address: email, redirect_url: redirectTo, notify: true,
      public_metadata: { techverse_username: username, techverse_role: portal === 'employee' ? 'employee' : existing?.role } }),
  });
  if (!clerkResponse.ok) {
    if (insertedNewProfile) await adminClient.from('company_members').delete().eq('user_id', memberId);
    else if (priorProfile) await adminClient.from('company_members').update({ ...priorProfile, updated_at: new Date().toISOString() }).eq('user_id', memberId);
    const detail = await clerkResponse.text();
    console.error('Clerk invitation rejected:', clerkResponse.status, detail.slice(0, 500));
    return json({ error: clerkResponse.status === 409 ? 'A Clerk account or invitation already exists for this email.' : 'Clerk could not send the invitation. Check invitation and redirect URL settings.' }, 502);
  }
  const invitation = await clerkResponse.json();
  const { error: saveInvitationError } = await adminClient.from('company_members')
    .update({ clerk_invitation_id: invitation.id, updated_at: new Date().toISOString() }).eq('user_id', memberId);
  if (saveInvitationError) console.error('Could not save Clerk invitation ID for profile:', memberId, saveInvitationError.message);
  return json({ ok: true, username, route: `/${portal}/${username}` });
});

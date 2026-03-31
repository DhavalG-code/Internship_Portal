import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';
  const errorRedirect = `${origin}/login?error=`;

  if (code) {
    const supabase = await createClient();

    // Exchange code for session
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error('[Auth Callback] Code exchange failed:', error.message);
      return NextResponse.redirect(`${errorRedirect}auth_failed`);
    }

    // Get user to check domain
    const { data: { user } } = await supabase.auth.getUser();

    if (!user?.email) {
      await supabase.auth.signOut();
      return NextResponse.redirect(`${errorRedirect}no_email`);
    }

    // Domain restriction: only @pilani.bits-pilani.ac.in
    const allowedDomains = ['pilani.bits-pilani.ac.in'];
    const emailDomain = user.email.split('@')[1];

    // For localhost development, allow all domains
    const isLocalhost = origin.includes('localhost') || origin.includes('127.0.0.1');
    
    if (!isLocalhost && !allowedDomains.includes(emailDomain)) {
      console.warn(`[Auth] Rejected email domain: ${emailDomain} (${user.email})`);
      await supabase.auth.signOut();
      return NextResponse.redirect(`${errorRedirect}domain`);
    }

    // Success — redirect to feed
    return NextResponse.redirect(`${origin}${next}`);
  }

  // No code — redirect to login with error
  return NextResponse.redirect(`${errorRedirect}no_code`);
}

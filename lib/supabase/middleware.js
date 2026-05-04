import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

export async function updateSession(request) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;

  const isPublic =
    path === '/login' ||
    path === '/signup' ||
    path === '/recuperar' ||
    path.startsWith('/api/public') ||
    path.startsWith('/_next') ||
    path === '/favicon.ico';

  // não autenticado tentando acessar app
  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // autenticado: verifica se completou diagnóstico
  if (user && !path.startsWith('/api') && !isPublic) {
    const { data: diag } = await supabase
      .from('diagnosticos')
      .select('completed_at')
      .eq('user_id', user.id)
      .maybeSingle();

    const isDiagPath = path.startsWith('/diagnostico');

    if (!diag?.completed_at && !isDiagPath) {
      const url = request.nextUrl.clone();
      url.pathname = '/diagnostico';
      return NextResponse.redirect(url);
    }
    if (diag?.completed_at && isDiagPath) {
      const url = request.nextUrl.clone();
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }
  }

  // autenticado em rota pública (login/signup) → manda pra raiz
  if (user && (path === '/login' || path === '/signup')) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

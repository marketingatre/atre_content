import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // checa diagnóstico
  const { data: diag } = await supabase
    .from('diagnosticos')
    .select('completed_at')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!diag?.completed_at) redirect('/diagnostico');
  redirect('/dashboard');
}

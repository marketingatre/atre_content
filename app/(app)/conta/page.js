import { createClient } from '@/lib/supabase/server';

export default async function ContaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  const { data: diag } = await supabase.from('diagnosticos').select('*').eq('user_id', user.id).maybeSingle();

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-navy mb-6">Conta</h1>

      <div className="card p-6 mb-6">
        <div className="text-xs uppercase tracking-wider text-navy-400 font-bold mb-3">Perfil</div>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div><div className="text-navy-400">Nome</div><div className="font-medium text-navy">{profile?.nome || '—'}</div></div>
          <div><div className="text-navy-400">E-mail</div><div className="font-medium text-navy">{user?.email}</div></div>
        </div>
      </div>

      <div className="card p-6 mb-6">
        <div className="text-xs uppercase tracking-wider text-navy-400 font-bold mb-3">Redes Sociais</div>
        <div className="space-y-2 text-sm">
          {Object.entries(diag?.urls || {}).filter(([,v])=>v).map(([k,v]) => (
            <div key={k} className="flex justify-between"><span className="text-navy-400 capitalize">{k}</span><a className="text-navy underline truncate max-w-md" href={v} target="_blank" rel="noreferrer">{v}</a></div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <div className="text-xs uppercase tracking-wider text-navy-400 font-bold mb-3">ICP Detectado</div>
        <div className="text-sm text-navy-700 whitespace-pre-line">{diag?.icp_sugerido || '—'}</div>
      </div>
    </div>
  );
}

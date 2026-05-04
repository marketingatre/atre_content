'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup(e) {
    e.preventDefault();
    setErro('');
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: { data: { nome } },
    });
    if (error) {
      setLoading(false);
      setErro(error.message);
      return;
    }
    // se já vem session (autoConfirm), salva nome no profile
    if (data.user) {
      await supabase.from('profiles').upsert({ id: data.user.id, nome }).select();
    }
    setLoading(false);
    router.push('/');
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-navy">Criar conta</h1>
      <p className="text-navy-400 mt-1">Vamos calibrar seus agentes em 3 passos.</p>

      <form onSubmit={handleSignup} className="mt-8 space-y-4">
        <div>
          <label className="label">Nome</label>
          <input className="input" required value={nome} onChange={(e)=>setNome(e.target.value)} placeholder="Seu nome" />
        </div>
        <div>
          <label className="label">E-mail</label>
          <input className="input" type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="voce@email.com" />
        </div>
        <div>
          <label className="label">Senha</label>
          <input className="input" type="password" required minLength={6} value={senha} onChange={(e)=>setSenha(e.target.value)} placeholder="Mínimo 6 caracteres" />
        </div>
        {erro && <div className="text-red-600 text-sm">{erro}</div>}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Criando…' : 'Criar conta'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-navy-400">
        Já tem conta? <Link href="/login" className="text-navy font-semibold underline">Entrar</Link>
      </div>
    </div>
  );
}

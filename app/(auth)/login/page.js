'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setErro('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    setLoading(false);
    if (error) {
      setErro(error.message);
    } else {
      router.push('/');
      router.refresh();
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-navy">Entrar</h1>
      <p className="text-navy-400 mt-1">Acesse sua plataforma de agentes.</p>

      <form onSubmit={handleLogin} className="mt-8 space-y-4">
        <div>
          <label className="label">E-mail</label>
          <input className="input" type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="voce@email.com" />
        </div>
        <div>
          <label className="label">Senha</label>
          <input className="input" type="password" required value={senha} onChange={(e)=>setSenha(e.target.value)} placeholder="••••••••" />
        </div>
        {erro && <div className="text-red-600 text-sm">{erro}</div>}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-navy-400">
        Não tem conta? <Link href="/signup" className="text-navy font-semibold underline">Cadastre-se</Link>
      </div>
    </div>
  );
}

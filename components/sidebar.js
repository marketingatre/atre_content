'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, LogOut, Settings, Sparkles } from 'lucide-react';
import { AGENTES_LISTA } from '@/lib/agentes-config';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const grupos = ['Instagram', 'YouTube', 'LinkedIn'];

  async function logout() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <aside className="w-64 bg-white border-r border-navy-100 h-screen sticky top-0 flex flex-col">
      <div className="p-6 border-b border-navy-100">
        <Link href="/dashboard" className="block">
          <div className="text-xl font-bold tracking-tight text-navy">
            ATrinca <span className="text-peach-500">Agentes</span>
          </div>
          <div className="text-[11px] uppercase tracking-wider text-navy-400 mt-0.5">Real Estate</div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        <Link href="/dashboard"
          className={cn(
            'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition',
            pathname === '/dashboard' ? 'bg-navy text-white' : 'text-navy-700 hover:bg-navy-50'
          )}>
          <LayoutDashboard size={18}/> Dashboard
        </Link>

        {grupos.map(g => (
          <div key={g} className="pt-4">
            <div className="px-3 text-[10px] uppercase tracking-wider text-navy-400 font-bold mb-1">{g}</div>
            {AGENTES_LISTA.filter(a => a.rede === g).map(a => {
              const ativo = pathname.startsWith(`/agentes/${a.slug}`);
              const Icon = a.icon;
              return (
                <Link key={a.slug} href={`/agentes/${a.slug}`}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition',
                    ativo ? 'bg-peach-100 text-navy font-medium' : 'text-navy-600 hover:bg-navy-50'
                  )}>
                  <Icon size={16}/> {a.nome}
                  {a.destaque && <Sparkles size={12} className="text-peach-500 ml-auto"/>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-navy-100 space-y-1">
        <Link href="/conta" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-navy-600 hover:bg-navy-50">
          <Settings size={16}/> Conta
        </Link>
        <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-navy-600 hover:bg-navy-50">
          <LogOut size={16}/> Sair
        </button>
      </div>
    </aside>
  );
}

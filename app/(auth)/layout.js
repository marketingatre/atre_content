export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-navy text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="text-2xl font-bold tracking-tight">
            ATrinca <span className="text-peach">Agentes</span>
          </div>
          <div className="text-navy-100 text-sm mt-1">Plataforma de conteúdo · Real Estate</div>
        </div>
        <div className="relative z-10 max-w-md">
          <div className="text-3xl font-semibold leading-tight">
            9 agentes especializados.<br/>
            Conteúdo de autoridade<br/>
            <span className="text-peach">no piloto automático.</span>
          </div>
          <div className="text-navy-100 mt-4 text-sm">
            Diagnóstico inicial. ICP definido por IA. Carrossel, Stories, Reels, Newsletters — tudo no padrão ATrinca.
          </div>
        </div>
        <div className="relative z-10 text-xs text-navy-200">
          © {new Date().getFullYear()} ATrinca Real Estate
        </div>
        <div className="absolute -right-32 -bottom-32 w-96 h-96 rounded-full bg-peach/20 blur-3xl"></div>
        <div className="absolute -left-20 top-20 w-72 h-72 rounded-full bg-peach/10 blur-3xl"></div>
      </div>
      <div className="flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

import React from 'react';
import { ChatCard } from './components/ChatCard';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 py-8 px-4 flex flex-col items-center">
      
      {/* Background Decor */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[140px] animate-pulse" />
        <div className="absolute top-1/2 -right-40 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[140px] animate-pulse delay-1000" />
        <div className="absolute -bottom-40 left-1/3 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[140px] animate-pulse delay-2000" />
      </div>

      {/* Header */}
      <header className="text-center mb-10 px-4 max-w-6xl w-full">
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
          Simulação de Arquitetura Distribuída
        </h1>
        <p className="text-sm md:text-base text-slate-400 mt-2 max-w-2xl mx-auto">
          Dois dispositivos conectados a servidores independentes comunicando-se instantaneamente via 
          <span className="text-indigo-400 font-medium">Redis Pub/Sub</span>. 
          Teste em tempo real com múltiplas abas do navegador.
        </p>
      </header>

      {/* Two Phones Container */}
      <div className="flex flex-col lg:flex-row items-center justify-center gap-6 md:gap-10 max-w-6xl w-full px-4">
        
        {/* Phone A - Server 3000 */}
        <ChatCard 
          title="📱 Usuário A (Alice)"
          port="3000"
          accentColor="indigo"
          defaultNickname="Alice"
          initialConnected={false}
        />

        {/* Redis Indicator (Desktop only) */}
        <div className="hidden lg:flex flex-col items-center justify-center gap-3 text-slate-500 px-4">
          <div className="p-4 rounded-2xl bg-white/10 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-xl text-center min-w-[120px]">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-semibold text-emerald-400">REDIS</span>
            </div>
            <div className="text-xs text-slate-400">Pub/Sub Engine</div>
            <div className="text-[10px] text-slate-500 mt-1">localhost:6379</div>
          </div>
          <div className="w-px h-16 bg-gradient-to-b from-indigo-500/50 to-purple-500/50" />
        </div>

        {/* Phone B - Server 3001 */}
        <ChatCard 
          title="📱 Usuário B (Breneslavio)"
          port="3001"
          accentColor="purple"
          defaultNickname="Breneslavio"
          initialConnected={false}
        />

      </div>

      {/* Footer Info */}
      <footer className="mt-10 text-center text-xs text-slate-500 max-w-6xl w-full px-4">
        <p>Servidores WebSocket rodando nas portas <span className="font-mono text-slate-300">3000</span> e <span className="font-mono text-slate-300">3001</span> • Redis Pub/Sub na porta <span className="font-mono text-slate-300">6379</span></p>
        <p className="mt-1">Abra esta página em múltiplas abas/janelas para simular diferentes usuários</p>
      </footer>

    </div>
  );
}

export default App;
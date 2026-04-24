import ChatRoom from './components/ChatRoom';
import { BookOpen, FileText, Megaphone, Scale, MapPin, User as UserIcon } from 'lucide-react';

export default function App() {
  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar: Institutional Navigation */}
      <aside className="w-72 bg-sindesena-dark text-white flex flex-col shrink-0 hidden md:flex">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sena rounded flex items-center justify-center font-bold text-xl shadow-lg">S</div>
            <div>
              <h1 className="text-lg font-bold leading-tight">SINDESENA</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Asistente Virtual</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <p className="text-[10px] uppercase font-bold text-slate-500 px-2 pb-1">Repositorio Normativo</p>
          <div className="space-y-1">
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm bg-white/5 rounded-md border-l-2 border-sena text-white transition-all shadow-sm group">
              <BookOpen className="w-4 h-4 text-sena group-hover:scale-110 transition-transform" /> 
              <span>Acuerdos Colectivos</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-white/10 rounded-md transition-colors group">
              <FileText className="w-4 h-4 text-slate-500 group-hover:text-sena" /> 
              <span>Estatutos Vigentes</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-white/10 rounded-md transition-colors group">
              <Megaphone className="w-4 h-4 text-slate-500 group-hover:text-sena" /> 
              <span>Circulares Nacionales</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-white/10 rounded-md transition-colors group">
              <Scale className="w-4 h-4 text-slate-500 group-hover:text-sena" /> 
              <span>Pliego de Peticiones</span>
            </button>
          </div>

          <div className="pt-6">
            <p className="text-[10px] uppercase font-bold text-slate-500 px-2 pb-1">Mi Perfil Gremial</p>
            <div className="px-3 py-2 bg-sena/10 border border-sena/20 rounded-md text-sena text-xs shadow-inner">
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="w-3 h-3" />
                <span className="font-bold">Regional:</span>
              </div>
              <p className="pl-5 text-slate-300">Sede Bogotá / D.C.</p>
            </div>
          </div>
        </nav>

        <div className="p-4 bg-black/30 border-t border-white/5">
          <div className="flex items-center gap-3 hover:bg-white/5 p-2 rounded-lg transition-colors cursor-pointer group">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs border border-slate-700 transition-colors group-hover:border-sena">
              <UserIcon className="w-4 h-4 text-slate-400 group-hover:text-white" />
            </div>
            <div className="text-xs truncate">
              <p className="font-medium text-slate-200">Compañero Invitado</p>
              <p className="text-slate-500">Base Sindical</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <ChatRoom />
      </main>
    </div>
  );
}

import { useState, useEffect } from 'react';
import ChatRoom from './components/ChatRoom';
import { BookOpen, FileText, Megaphone, Scale, User as UserIcon, Moon, Sun, LogIn, LogOut, Loader2 } from 'lucide-react';
import { auth, signInWithGoogle } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { getUserProfile, createUserProfile, UserProfile } from './services/userService';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') as 'light' | 'dark' || 'light';
    }
    return 'light';
  });

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        let userProfile = await getUserProfile(currentUser.uid);
        if (!userProfile) {
          // Automatic profile creation for demonstration
          const newProfile = {
            uid: currentUser.uid,
            nombres_completos: currentUser.displayName || 'Afiliado SENA',
            correo_institucional: currentUser.email || '',
            rol: currentUser.email?.endsWith('@sena.edu.co') ? 'INSTRUCTOR' as const : 'APRENDIZ' as const,
            afiliado_active: false
          };
          await createUserProfile(newProfile);
          userProfile = await getUserProfile(currentUser.uid);
        }
        setProfile(userProfile);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = () => auth.signOut();

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
        <Loader2 className="w-8 h-8 animate-spin text-sindesena-red" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 transition-colors">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 border border-slate-200 dark:border-slate-800 text-center flex flex-col items-center">
          <img src="/images/logo_sindesena_vertical.png" alt="SINDESENA" className="h-24 w-auto mb-8 dark:filter dark:brightness-0 dark:invert" />
          <h1 className="text-2xl font-black text-slate-800 dark:text-white mb-2 italic">Sind*IA Huila</h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8 text-sm">
            Accesa al ecosistema de inteligencia sindical para la defensa de lo público y la calidad educativa del SENA.
          </p>
          <button 
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-3 bg-sindesena-red hover:bg-red-700 text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-95 text-sm uppercase tracking-wider"
          >
            <LogIn className="w-5 h-5" />
            Ingresar con Cuenta SENA
          </button>
          <p className="mt-6 text-[10px] text-slate-400 uppercase font-bold tracking-widest text-center opacity-70">
            Unidos por la recuperación del SENA para los colombianos
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 overflow-hidden transition-colors duration-300">
      {/* Sidebar: Institutional Navigation */}
      <aside className="w-72 bg-sindesena-dark text-white flex flex-col shrink-0 hidden md:flex border-r border-white/5">
        <div className="p-6 border-b border-white/10">
          <div className="flex flex-col items-center gap-4">
            <img 
              src="/images/logo_sindesena_vertical.png" 
              alt="SINDESENA Logo" 
              className="w-44 h-auto filter brightness-0 invert transition-transform hover:scale-105 duration-300"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
            <div className="hidden flex flex-col items-center gap-1">
              <div className="w-12 h-12 bg-sindesena-red rounded-xl flex items-center justify-center font-bold text-2xl shadow-lg ring-2 ring-white/20">S</div>
              <h1 className="text-xl font-black tracking-tighter">SINDESENA</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.3em] font-bold">Huila</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-5 space-y-3 overflow-y-auto no-scrollbar">
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-500 px-2 pb-2 tracking-widest">Normatividad</p>
            <div className="space-y-1.5">
              <button className="w-full flex items-center gap-3 px-3 py-2 text-sm bg-white/5 rounded-lg border-l-2 border-sindesena-red text-white transition-all shadow-sm group">
                <BookOpen className="w-4 h-4 text-sindesena-red group-hover:scale-110 transition-transform" /> 
                <span className="font-medium">Acuerdos Colectivos</span>
              </button>
              <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all group">
                <FileText className="w-4 h-4 text-slate-600 group-hover:text-sindesena-red" /> 
                <span>Estatutos Vigentes</span>
              </button>
              <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all group">
                <Megaphone className="w-4 h-4 text-slate-600 group-hover:text-sindesena-red" /> 
                <span>Circulares Nacionales</span>
              </button>
              <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all group">
                <Scale className="w-4 h-4 text-slate-600 group-hover:text-sindesena-red" /> 
                <span>Pliego de Peticiones</span>
              </button>
            </div>
          </div>

          <div className="pt-4">
            <p className="text-[10px] uppercase font-bold text-slate-500 px-2 pb-2 tracking-widest">Información Gremial</p>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all group">
              <Megaphone className="w-4 h-4 text-slate-600 group-hover:text-sindesena-red" /> 
              <span>Noticias Junta Nacional</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all group">
              <FileText className="w-4 h-4 text-slate-600 group-hover:text-sindesena-red" /> 
              <span>Glosario Sindical</span>
            </button>
          </div>

          <div className="pt-4">
            <p className="text-[10px] uppercase font-bold text-slate-500 px-2 pb-2 tracking-widest">Cuenta</p>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all group"
            >
              <LogOut className="w-4 h-4 text-slate-600 group-hover:text-sindesena-red" />
              <span>Cerrar Sesión</span>
            </button>
            <button 
              onClick={toggleTheme}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all group mt-2"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-slate-600 group-hover:text-sindesena-red" />
              ) : (
                <Sun className="w-4 h-4 text-slate-600 group-hover:text-sindesena-red" />
              )}
              <span>Tema {theme === 'light' ? 'Oscuro' : 'Claro'}</span>
            </button>
          </div>
        </nav>

        <div className="p-4 bg-black/40 border-t border-white/5">
          <div className="flex items-center gap-3 hover:bg-white/5 p-2 rounded-xl transition-all cursor-pointer group">
            <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-xs border border-slate-700 transition-colors group-hover:border-sindesena-red shadow-inner overflow-hidden">
              {profile?.nombres_completos ? (
                <div className="text-[10px] font-bold text-slate-300">
                  {profile.nombres_completos.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
              ) : (
                <UserIcon className="w-5 h-5 text-slate-500 group-hover:text-white" />
              )}
            </div>
            <div className="text-xs truncate flex-1 leading-tight">
              <p className="font-bold text-slate-200 truncate">{profile?.nombres_completos || 'Afiliado'}</p>
              <p className="text-slate-500 text-[9px] uppercase tracking-wider font-semibold">{profile?.rol || 'Visitante'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <ChatRoom theme={theme} toggleTheme={toggleTheme} />
      </main>
    </div>
  );
}

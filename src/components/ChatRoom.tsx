import { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Info, ChevronRight, MessageSquare, Sun, Moon } from 'lucide-react';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { sendMessage } from '../services/gemini';
import { cn } from '../lib/utils';
import { auth } from '../lib/firebase';
import { saveChatLog } from '../services/chatHistoryService';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface ChatRoomProps {
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

export default function ChatRoom({ theme, toggleTheme }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: '¡Un saludo solidario, compañero! Soy **Sind*IA**, el asistente virtual de **SINDESENA**. Estoy aquí para guiarte en temas de derechos laborales, información sindical y defensa de nuestro querido SENA.\n\n¿En qué puedo apoyarte hoy?'
    }
  ]);
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const validateInput = (text: string) => {
    if (text.length > 800) {
      return "La consulta es demasiado extensa. Por favor, sea más breve (máximo 800 caracteres).";
    }
    // Simple filter for inappropriate content (demonstration)
    const blockedKeywords = ['palabra_inadecuada1', 'palabra_inadecuada2'];
    if (blockedKeywords.some(keyword => text.toLowerCase().includes(keyword))) {
      return "Su consulta contiene términos no permitidos por nuestra política de convivencia.";
    }
    return null;
  };
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedTopics = [
    "¿Qué es SINDESENA?",
    "Beneficios del Acuerdo Colectivo",
    "Estabilidad laboral en el SENA",
    "¿Cómo afiliarme al sindicato?",
    "Defensa de lo público"
  ];

  const handleSuggestedClick = (topic: string) => {
    setInput(topic);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    const error = validateInput(input);
    if (error) {
      setInputError(error);
      return;
    }
    
    if (!input.trim() || isLoading) return;

    const userText = input;
    setInputError(null);
    const userMessage: Message = { role: 'user', content: userText };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await sendMessage([...messages, userMessage]);
      const modelMessage: Message = { role: 'model', content: response };
      setMessages(prev => [...prev, modelMessage]);

      // Save to Firebase if user is logged in
      if (auth.currentUser) {
        saveChatLog({
          consulta_id: crypto.randomUUID(),
          uid_usuario: auth.currentUser.uid,
          pregunta_texto: userText,
          respuesta_generada: response,
          documentos_contexto: []
        }).catch(err => console.error("Error logging chat:", err));
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        role: 'model', 
        content: 'Lo siento, ha ocurrido un error al procesar tu consulta. Por favor, intenta de nuevo.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Header */}
      <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 shrink-0 relative z-10 shadow-sm">
        <div className="flex items-center gap-3">
          {/* Logo SINDESENA Superior Izquierda (Visible predominantemente en móviles) */}
          <div className="md:hidden mr-2">
            <img 
              src="/images/logo_sindesena_vertical.png" 
              alt="SINDESENA" 
              className="h-8 w-auto dark:filter dark:brightness-0 dark:invert transition-all"
            />
          </div>
          <div className="relative">
            <span className="w-2.5 h-2.5 rounded-full bg-sindesena-red animate-pulse absolute -top-0.5 -right-0.5 border-2 border-white dark:border-slate-900 z-10"></span>
            <div className="w-9 h-9 bg-sindesena-red/10 rounded-lg flex items-center justify-center overflow-hidden ring-1 ring-sindesena-red/20 shadow-sm">
              <img 
                src="/images/sindesena_fist.png" 
                alt="Sind*IA" 
                className="w-7 h-7 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                }}
              />
              <Bot className="text-sindesena-red w-5 h-5 hidden" />
            </div>
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 tracking-tight">Sind*IA <span className="text-[10px] font-medium text-slate-400 ml-1">ONLINE</span></h2>
            <p className="text-[10px] text-sindesena-red font-bold tracking-wider uppercase">Defensa de lo Público</p>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <button 
            onClick={toggleTheme}
            className="md:hidden p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500 dark:text-slate-400"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          <div className="hidden sm:flex gap-3 mr-2">
            <button className="text-[10px] font-bold text-sindesena-red uppercase tracking-tight hover:bg-sindesena-red/5 px-2 py-1 rounded transition-colors">Normatividad</button>
            <button className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tight hover:bg-slate-100 dark:hover:bg-slate-800 px-2 py-1 rounded transition-colors">Transparencia</button>
          </div>
          <button 
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400 dark:text-slate-500"
            onClick={() => window.open('https://sindesena.org', '_blank')}
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 no-scrollbar bg-pattern dark:bg-pattern-dark">
        {messages.map((message, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={cn(
              "flex gap-4 items-start max-w-4xl mx-auto w-full",
              message.role === 'user' ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div className={cn(
              "w-9 h-9 rounded flex-shrink-0 flex items-center justify-center text-xs font-bold shadow-md transition-transform hover:scale-105 overflow-hidden",
              message.role === 'user' 
                ? "bg-sindesena-dark text-white ring-2 ring-slate-800/20" 
                : "bg-white dark:bg-slate-800 border-2 border-sindesena-red text-white"
            )}>
              {message.role === 'user' ? (
                <User className="w-5 h-5 text-slate-200" />
              ) : (
                <img 
                  src="/images/sindesena_fist.png" 
                  alt="IA" 
                  className="w-7 h-7 object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement?.classList.add('bg-sindesena-red');
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              )}
              {message.role === 'model' && <span className="hidden">IA</span>}
            </div>
            
            <div className={cn(
              "p-5 md:p-6 rounded-2xl shadow-xl max-w-3xl border-t transition-all",
              message.role === 'user' 
                ? "bg-slate-800 text-slate-100 border-slate-700 rounded-tr-none" 
                : "bg-white dark:bg-slate-900 border-l-4 border-sindesena-red rounded-tl-none ring-1 ring-slate-200 dark:ring-slate-800 text-slate-700 dark:text-slate-300"
            )}>
              <div className={cn(
                "prose prose-sm max-w-none leading-relaxed transition-colors",
                message.role === 'model' ? "prose-red dark:prose-invert" : "prose-slate dark:prose-invert"
              )}>
                {message.role === 'model' && index === 0 ? (
                  <div className="mb-4">
                    <span className="text-[10px] font-bold text-sindesena-red uppercase tracking-wider mb-2 block border-b border-sindesena-red/10 pb-1">Mensaje de Bienvenida</span>
                    <Markdown>{message.content}</Markdown>
                  </div>
                ) : (
                  <Markdown>{message.content}</Markdown>
                )}
              </div>
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex gap-4 items-start max-w-4xl mx-auto w-full">
            <div className="w-9 h-9 rounded bg-white dark:bg-slate-800 border-2 border-sindesena-red flex-shrink-0 flex items-center justify-center text-white text-xs font-bold animate-pulse shadow-md overflow-hidden">
              <img 
                src="/images/sindesena_fist.png" 
                alt="IA" 
                className="w-7 h-7 object-contain opacity-50"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement?.classList.add('bg-sindesena-red');
                  e.currentTarget.parentElement?.classList.remove('bg-white');
                  e.currentTarget.parentElement?.classList.remove('dark:bg-slate-800');
                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                }}
              />
              <span className="hidden">IA</span>
            </div>
            <div className="bg-white dark:bg-slate-900 border-l-4 border-sindesena-red p-5 rounded-2xl rounded-tl-none shadow-md flex flex-col gap-3 min-w-[280px] ring-1 ring-slate-200 dark:ring-slate-800">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-sindesena-red" />
                <span className="text-xs font-medium italic">Sind*IA está consultando normatividad...</span>
              </div>
              <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full w-full overflow-hidden">
                <div className="h-full bg-sindesena-red/30 animate-pulse w-2/3"></div>
              </div>
            </div>
          </div>
        )}
        
        {/* Decorative Information Cards Section */}
        {messages.length < 5 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12 max-w-4xl mx-auto w-full pb-12 px-2">
            <div className="bg-sindesena-red/5 dark:bg-sindesena-red/10 border border-sindesena-red/10 p-4 rounded-xl shadow-sm hover:shadow-md transition-all group cursor-pointer text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <div className="p-1.5 bg-sindesena-red/10 rounded-md group-hover:bg-sindesena-red/20 transition-colors">
                  <ChevronRight className="w-3 h-3 text-sindesena-red" />
                </div>
                <h4 className="text-xs font-bold text-sindesena-red tracking-tight uppercase">Asamblea General</h4>
              </div>
              <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-normal opacity-80 italic">Seguimiento a compromisos de planta y formalización laboral docente.</p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm hover:shadow-md transition-all group cursor-pointer text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-md group-hover:bg-sindesena-red/10 transition-colors">
                  <MessageSquare className="w-3 h-3 text-slate-600 dark:text-slate-500 group-hover:text-sindesena-red" />
                </div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-tight uppercase">Derecho Laboral</h4>
              </div>
              <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-normal opacity-80">Consultas sobre bonificación por servicios prestados y traslados.</p>
            </div>
            <div className="bg-slate-100/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm hover:shadow-md transition-all group cursor-pointer text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <div className="p-1.5 bg-slate-200 dark:bg-slate-700 rounded-md group-hover:bg-slate-300 dark:group-hover:bg-slate-600 transition-colors">
                  <Info className="w-3 h-3 text-slate-700 dark:text-slate-300" />
                </div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-tight uppercase">SINDESENA Hoy</h4>
              </div>
              <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-normal opacity-80">Contactos: correspondencia@sindesena.org | Extensiones: 12450 - 12451</p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Topics bar as a floating overlay above interaction */}
      <AnimatePresence>
        {!isLoading && messages.length < 15 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="px-6 py-3 bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-md overflow-x-auto whitespace-nowrap flex gap-2 no-scrollbar border-t border-slate-200/50 dark:border-slate-800/50"
          >
            {suggestedTopics.map((topic, i) => (
              <button
                key={i}
                onClick={() => handleSuggestedClick(topic)}
                className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold uppercase tracking-wider rounded-full hover:bg-sindesena-red/5 dark:hover:bg-sindesena-red/10 hover:border-sindesena-red/30 hover:text-sindesena-red dark:hover:text-sindesena-red transition-all shadow-sm shrink-0 active:scale-95"
              >
                {topic}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interaction Bar */}
      <div className="p-6 md:p-8 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto group">
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (inputError) setInputError(null);
            }}
            disabled={isLoading}
            placeholder="Escriba su consulta jurídica o gremial..."
            className={cn(
              "w-full pl-7 pr-16 py-4.5 bg-slate-50 dark:bg-slate-950 border rounded-full text-sm font-medium transition-all shadow-inner focus:outline-none focus:ring-4 placeholder:text-slate-400 group-hover:border-slate-400 dark:group-hover:border-slate-600",
              inputError 
                ? "border-red-500 ring-red-500/10 focus:border-red-500 focus:ring-red-500/20 text-red-900 dark:text-red-100" 
                : "border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-sindesena-red/5 focus:border-sindesena-red"
            )}
          />
          {inputError && (
            <div className="absolute -top-10 left-6 right-6">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500 text-white text-[10px] font-bold py-1.5 px-4 rounded-full shadow-lg flex items-center gap-2"
              >
                <Info className="w-3 h-3" />
                {inputError}
              </motion.div>
            </div>
          )}
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-3.5 bg-sindesena-red text-white rounded-full hover:bg-red-700 dark:hover:bg-red-600 disabled:opacity-30 disabled:hover:bg-sindesena-red transition-all shadow-lg active:scale-90 flex items-center justify-center transform"
            title="Enviar mensaje"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
        <p className="text-[10px] text-center mt-5 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-[0.3em] opacity-80">
          SINDESENA HUILA — UNIDOS POR LA DEFENSA DE LO PÚBLICO
        </p>
      </div>
    </div>
  );
}

import { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Info, ChevronRight, MessageSquare } from 'lucide-react';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { sendMessage } from '../services/gemini';
import { cn } from '../lib/utils';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function ChatRoom() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: '¡Un saludo solidario, compañero! Soy **Sind*IA**, el asistente virtual de **SINDESENA**. Estoy aquí para guiarte en temas de derechos laborales, información sindical y defensa de nuestro querido SENA.\n\n¿En qué puedo apoyarte hoy?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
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
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await sendMessage([...messages, userMessage]);
      setMessages(prev => [...prev, { role: 'model', content: response }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 relative z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="relative">
            <span className="w-2.5 h-2.5 rounded-full bg-sena animate-pulse absolute -top-0.5 -right-0.5 border-2 border-white"></span>
            <div className="w-9 h-9 bg-sena/10 rounded-lg flex items-center justify-center">
              <Bot className="text-sena w-5 h-5" />
            </div>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-800">Sind*IA: Conectada con la Base</h2>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Defensa de lo Público</p>
          </div>
        </div>
        <div className="flex gap-4 items-center">
          <div className="hidden sm:flex gap-3">
            <button className="text-[10px] font-bold text-sena uppercase tracking-tight hover:bg-sena/5 px-2 py-1 rounded transition-colors">Normatividad</button>
            <button className="text-[10px] font-bold text-slate-400 uppercase tracking-tight hover:bg-slate-100 px-2 py-1 rounded transition-colors">Transparencia</button>
          </div>
          <button 
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
            onClick={() => window.open('https://sindesena.org', '_blank')}
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 no-scrollbar bg-pattern">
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
              "w-9 h-9 rounded flex-shrink-0 flex items-center justify-center text-xs font-bold shadow-sm transition-transform hover:scale-105",
              message.role === 'user' 
                ? "bg-sindesena-dark text-white" 
                : "bg-sena text-white"
            )}>
              {message.role === 'user' ? <User className="w-5 h-5" /> : "IA"}
            </div>
            
            <div className={cn(
              "p-5 md:p-6 rounded-2xl shadow-md max-w-3xl border-t transition-all",
              message.role === 'user' 
                ? "bg-white border-slate-100 rounded-tr-none" 
                : "bg-white border-l-4 border-sena rounded-tl-none ring-1 ring-slate-100"
            )}>
              <div className={cn(
                "prose prose-sm max-w-none text-slate-700 leading-relaxed",
                message.role === 'model' ? "prose-emerald" : "prose-slate"
              )}>
                {message.role === 'model' && index === 0 ? (
                  <div className="mb-4">
                    <span className="text-[10px] font-bold text-sena uppercase tracking-wider mb-2 block">Saludo Solidario</span>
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
            <div className="w-9 h-9 rounded bg-sena flex-shrink-0 flex items-center justify-center text-white text-xs font-bold animate-pulse shadow-md">
              IA
            </div>
            <div className="bg-white border-l-4 border-sena p-5 rounded-2xl rounded-tl-none shadow-md flex flex-col gap-3 min-w-[280px]">
              <div className="flex items-center gap-2 text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-sena" />
                <span className="text-xs font-medium italic">Consultando repositorio jurídico...</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full w-full overflow-hidden">
                <div className="h-full bg-sena/30 animate-pulse w-2/3"></div>
              </div>
            </div>
          </div>
        )}
        
        {/* Decorative Information Cards Section */}
        {messages.length < 5 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12 max-w-4xl mx-auto w-full pb-12">
            <div className="bg-sena/5 border border-sena/10 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-sena/10 rounded-md group-hover:bg-sena/20 transition-colors">
                  <ChevronRight className="w-3 h-3 text-sena" />
                </div>
                <h4 className="text-xs font-bold text-sena tracking-tight uppercase">Asamblea General</h4>
              </div>
              <p className="text-[10px] text-slate-600 leading-normal opacity-80 italic">Seguimiento a compromisos de planta y formalización laboral docente.</p>
            </div>
            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-slate-100 rounded-md group-hover:bg-sena/10 transition-colors">
                  <MessageSquare className="w-3 h-3 text-slate-600 group-hover:text-sena" />
                </div>
                <h4 className="text-xs font-bold text-slate-800 tracking-tight uppercase">Derecho Laboral</h4>
              </div>
              <p className="text-[10px] text-slate-600 leading-normal opacity-80">Consultas sobre bonificación por servicios prestados y traslados.</p>
            </div>
            <div className="bg-slate-100/50 border border-slate-200 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-slate-200 rounded-md group-hover:bg-slate-300 transition-colors">
                  <Info className="w-3 h-3 text-slate-700" />
                </div>
                <h4 className="text-xs font-bold text-slate-800 tracking-tight uppercase">Canales SINDESENA</h4>
              </div>
              <p className="text-[10px] text-slate-600 leading-normal opacity-80">Contactos: correspondencia@sindesena.org | Extensiones: 12450 - 12451</p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Topics bar as a floating overlay above interaction */}
      <AnimatePresence>
        {!isLoading && messages.length < 10 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="px-6 py-2 bg-slate-50/80 backdrop-blur-sm overflow-x-auto whitespace-nowrap flex gap-2 no-scrollbar border-t border-slate-200/50"
          >
            {suggestedTopics.map((topic, i) => (
              <button
                key={i}
                onClick={() => handleSuggestedClick(topic)}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-[10px] font-bold uppercase tracking-wider rounded-full hover:bg-sena/5 hover:border-sena/20 hover:text-sena transition-all shadow-sm shrink-0"
              >
                {topic}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interaction Bar */}
      <div className="p-6 md:p-8 bg-white border-t border-slate-200">
        <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="Escriba su consulta jurídica o gremial..."
            className="w-full pl-6 pr-16 py-4 bg-slate-50 border border-slate-300 rounded-full text-sm font-medium text-slate-700 shadow-sm focus:outline-none focus:ring-4 focus:ring-sena/5 focus:border-sena transition-all placeholder:text-slate-400 group-hover:border-slate-400"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-sena text-white rounded-full hover:bg-sena-dark disabled:opacity-30 disabled:hover:bg-sena transition-all shadow-lg active:scale-95 flex items-center justify-center"
            title="Enviar mensaje"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
        <p className="text-[10px] text-center mt-4 text-slate-400 font-bold uppercase tracking-[0.2em] opacity-60">
          SINDESENA — En defensa de lo público y la calidad educativa
        </p>
      </div>
    </div>
  );
}


import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: number;
}

const Support: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "Hello! I'm your SmartPark AI assistant. How can I help you today?", sender: 'ai', timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), text: input, sender: 'user', timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `The user says: ${input}. You are a support assistant for SmartPark, an app that finds parking in India. Be helpful, professional, and friendly. If they ask about fees, mention service charges are ₹80. If they ask about gates, say they open automatically via license plate recognition.`,
        config: {
          systemInstruction: "You are the help and support agent for the SmartPark app in India. Keep answers under 3 sentences.",
          temperature: 0.7,
        },
      });

      const aiMsg: Message = { id: (Date.now() + 1).toString(), text: response.text || "I'm sorry, I couldn't process that.", sender: 'ai', timestamp: Date.now() };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = { id: (Date.now() + 1).toString(), text: "Connection error. Please try again later.", sender: 'ai', timestamp: Date.now() };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full bg-background-dark flex flex-col">
      <header className="p-6 pt-14 border-b border-slate-800 flex items-center gap-4 bg-background-dark/80 ios-blur shrink-0">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-primary transition-transform active:scale-90">
          <span className="material-icons-round">arrow_back_ios_new</span>
        </button>
        <div>
          <h1 className="text-2xl font-black text-white leading-none">Support AI</h1>
          <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mt-1">Agent Online</p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 hide-scrollbar">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-3xl ${m.sender === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-slate-800 text-slate-200 rounded-tl-none'}`}>
              <p className="text-sm font-medium leading-relaxed">{m.text}</p>
              <p className={`text-[9px] mt-2 opacity-60 ${m.sender === 'user' ? 'text-white' : 'text-slate-500'}`}>
                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 p-4 rounded-3xl rounded-tl-none animate-pulse">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-slate-600 rounded-full"></div>
                <div className="w-1.5 h-1.5 bg-slate-600 rounded-full"></div>
                <div className="w-1.5 h-1.5 bg-slate-600 rounded-full"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 border-t border-slate-800 bg-background-dark/80 ios-blur safe-bottom">
        <div className="flex gap-3">
          <input 
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Type your question..."
            className="flex-1 bg-slate-800/50 border-slate-700 rounded-2xl px-5 py-4 text-sm text-white focus:ring-primary focus:border-primary placeholder:text-slate-600"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20 active:scale-90 transition-all disabled:opacity-50 disabled:grayscale"
          >
            <span className="material-icons-round">send</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Support;

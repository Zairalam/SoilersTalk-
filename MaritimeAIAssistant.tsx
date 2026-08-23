import React, { useState } from 'react';
import { 
  X, Sparkles, Send, Bot, Ship, Cpu, Wrench, 
  HelpCircle, CheckCircle2, AlertTriangle, BookOpen, Anchor
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const MaritimeAIAssistant: React.FC<Props> = ({ isOpen, onClose }) => {
  const { isDark } = useTheme();
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: 'Ahoy Shipmate! I am your Marine AI Advisor. Ask me anything about engine room machinery troubleshooting (purifiers, aux engines, boilers), deck operations, COLREGs, SOLAS & MARPOL checklists, galley equipment, or MLC 2006 crew rights.'
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const quickPrompts = [
    'Alfa Laval S-type purifier high operating water alarm causes',
    'Main Engine exhaust gas temperature deviation troubleshooting',
    'SOLAS requirements for enclosed space rescue drills',
    'Combi-steamer error code E01 in vessel galley',
    'MLC 2006 maximum continuous service period and repatriation rights',
    'Port State Control (PSC) top checklist for tanker deck manifold'
  ];

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || query;
    if (!text.trim() || isLoading) return;

    const userMsg = text.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setQuery('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/maritime-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: userMsg, context: 'Merchant Navy Sailor Discussion' })
      });

      const data = await res.json();
      setMessages(prev => [
        ...prev,
        { role: 'assistant', text: data.answer || 'Technical advice generated.' }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { 
          role: 'assistant', 
          text: 'Unable to connect to AI satellite stream. Always refer to vessel SMS, maker manuals, and Chief Engineer / Master instructions.' 
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      id="maritime-ai-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className={`relative w-full max-w-2xl border rounded-2xl shadow-2xl overflow-hidden my-6 flex flex-col h-[650px] max-h-[90vh] transition-colors ${
          isDark 
            ? 'bg-slate-900 border-indigo-500/40 text-slate-200' 
            : 'bg-white border-indigo-200 text-slate-800'
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between flex-shrink-0 ${
          isDark 
            ? 'bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border-indigo-500/30' 
            : 'bg-gradient-to-r from-indigo-50 via-sky-50 to-white border-indigo-100'
        }`}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`text-lg font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Marine AI Mate
                <span className={`text-xs px-2 py-0.5 rounded-full border ${
                  isDark ? 'bg-indigo-900/80 text-indigo-300 border-indigo-700' : 'bg-indigo-100 text-indigo-700 border-indigo-200'
                }`}>
                  STCW & Technical Advisor
                </span>
              </h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Immediate troubleshooting guidance, IMO conventions, and shipboard best practices
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg transition-colors ${
              isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Prompts Carousel */}
        <div className={`px-4 py-2 border-b flex items-center gap-2 overflow-x-auto flex-shrink-0 ${
          isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <span className={`text-[11px] font-bold uppercase tracking-wider flex-shrink-0 ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}>
            Quick Topics:
          </span>
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              className={`text-[11px] px-2.5 py-1 rounded-full whitespace-nowrap transition-colors flex-shrink-0 border ${
                isDark 
                  ? 'bg-slate-900 hover:bg-indigo-950/80 text-slate-300 hover:text-indigo-200 border-slate-700/80 hover:border-indigo-600' 
                  : 'bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border-slate-300 hover:border-indigo-300 shadow-2xs'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Chat History */}
        <div className={`flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 ${
          isDark ? 'bg-slate-900' : 'bg-slate-50/50'
        }`}>
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`p-3.5 rounded-2xl max-w-[85%] text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-sky-600 text-white rounded-tr-none'
                    : isDark
                      ? 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none shadow-md'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className={`p-3 rounded-2xl text-xs flex items-center gap-2 border ${
                isDark ? 'bg-slate-950 border-slate-800 text-indigo-300' : 'bg-white border-slate-200 text-indigo-700'
              }`}>
                <div className="w-3.5 h-3.5 border-2 border-indigo-400/40 border-t-indigo-500 rounded-full animate-spin" />
                <span>Consulting IMO regulations & marine engineering database...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input area */}
        <div className={`p-4 border-t flex-shrink-0 ${
          isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about machinery alarms, MLC contracts, port rules, galley..."
              className={`flex-1 border rounded-xl px-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-indigo-500 ${
                isDark 
                  ? 'bg-slate-900 border-slate-700 text-slate-200 placeholder:text-slate-500' 
                  : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:bg-white'
              }`}
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-950 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask AI Mate</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

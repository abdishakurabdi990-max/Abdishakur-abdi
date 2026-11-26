import React, { useState, useRef, useEffect } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  MessageSquare,
  X,
  Send,
  Building2,
  ShieldCheck,
  CheckCircle2,
  Minimize2,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import { Supplier } from '../types';

export const LiveSupplierChat: React.FC = () => {
  const {
    language,
    isChatOpen,
    setIsChatOpen,
    chatSupplier,
    setChatSupplier,
    suppliers,
    chatMessages,
    sendChatMessage,
  } = useMarketplace();

  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendChatMessage(inputText.trim());
    setInputText('');
  };

  const handleQuickQuestion = (q: string) => {
    sendChatMessage(q);
  };

  const currentSupplierMessages = chatMessages.filter(
    (m) => m.supplierId === chatSupplier.id || m.sender === 'user'
  );

  return (
    <>
      {/* Floating Messenger Launcher Pill */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-slate-900 hover:bg-slate-800 text-white p-3.5 sm:px-4 sm:py-3 rounded-full shadow-2xl border border-amber-500/40 flex items-center gap-2.5 transition-all hover:scale-105 group"
          title="B2B Supplier Messenger (TradeManager)"
          aria-label="Open B2B Supplier Chat"
        >
          <div className="relative">
            <MessageSquare className="w-5 h-5 text-amber-400" />
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-900 absolute -top-1 -right-1" />
          </div>
          <span className="hidden sm:inline text-xs font-bold whitespace-nowrap">
            {language === 'so' ? 'La Hadal Warshadaha (Chat)' : 'Supplier Live Chat'}
          </span>
        </button>
      )}

      {/* Floating Chat Window */}
      {isChatOpen && (
        <div className="fixed bottom-6 right-4 sm:right-6 z-50 w-[95vw] sm:w-[420px] h-[540px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5 truncate pr-2">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
                {chatSupplier.name.charAt(0)}
              </div>
              <div className="truncate">
                <div className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                  <span className="truncate">{chatSupplier.name}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                </div>
                <div className="text-[10px] text-slate-400 flex items-center gap-1 truncate">
                  <span>{chatSupplier.cityCountry}</span>
                  <span>·</span>
                  <span className="text-amber-400 font-semibold">{chatSupplier.responseRate} reply</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setIsChatOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Supplier Selector Pills */}
          <div className="p-2 bg-slate-50 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[11px]">
            {suppliers.map((s) => (
              <button
                key={s.id}
                onClick={() => setChatSupplier(s)}
                className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  chatSupplier.id === s.id
                    ? 'bg-slate-900 text-white font-bold'
                    : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {s.name.split(' ')[0]}
              </button>
            ))}
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50 text-xs">
            {/* Trade Assurance Guarantee Banner inside chat */}
            <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-[10px] text-emerald-800 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                {language === 'so'
                  ? 'Dhammaan heshiisyada halkan waxaa dammaanad qaaday SuuqBaba Trade Assurance.'
                  : 'Official trade communication protected under Trade Assurance escrow.'}
              </span>
            </div>

            {currentSupplierMessages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl leading-relaxed text-xs ${
                      isUser
                        ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-0.5 px-1">{msg.timestamp}</span>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Wholesale Questions */}
          <div className="p-2 border-t border-slate-100 bg-white flex items-center gap-1 overflow-x-auto scrollbar-none text-[10px]">
            <button
              onClick={() =>
                handleQuickQuestion(
                  language === 'so'
                    ? 'Ma bixisaan tijaabo (sample) ka hor kunteenarka?'
                    : 'Can I order a sample unit before full container?'
                )
              }
              className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors"
            >
              {language === 'so' ? '📦 Dalbo Tijaabo' : '📦 Order Sample'}
            </button>
            <button
              onClick={() =>
                handleQuickQuestion(
                  language === 'so'
                    ? 'Waqti intee leeg ayuu ku qaadanayaa dhoofinta dekedda Muqdisho / Berbera?'
                    : 'What is container transit time to Mogadishu port?'
                )
              }
              className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors"
            >
              {language === 'so' ? '⚓ Dhoofinta Dekedda' : '⚓ Port Lead Time'}
            </button>
            <button
              onClick={() =>
                handleQuickQuestion(
                  language === 'so'
                    ? 'Ma leedihiin shahaadada SGS ama Bureau Veritas?'
                    : 'Do you provide SGS inspection certificate?'
                )
              }
              className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors"
            >
              {language === 'so' ? '🛡️ Shahaadada SGS' : '🛡️ SGS Inspection'}
            </button>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-2.5 border-t border-slate-200 bg-white flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                language === 'so'
                  ? 'Qor farriintaada warshadda...'
                  : 'Type your message to factory...'
              }
              className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="p-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl transition-colors shrink-0"
              title="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

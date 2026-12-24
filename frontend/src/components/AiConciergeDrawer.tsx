import { Bot, Send, Sparkles, Ticket, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api } from '../api';
import type { AiMessage, BookingItem, RouteItem, User } from '../types';

interface Props {
  open: boolean;
  onToggle: () => void;
  user: User | null;
  aiEngine: 'gemini-4-hydrogen' | 'local-concierge-fallback';
  onSelectRouteFromAi: (route: RouteItem) => void;
  onBookingChanged: (booking?: BookingItem) => void;
  onOpenTicket: (booking: BookingItem) => void;
}

const SUGGESTIONS = [
  'Best flight Delhi to Mumbai?',
  'Book a bus Mumbai to Pune for me',
  'How does Voya3D keep my data secure?',
  'Explain black holes in 3 simple lines',
];

export function AiConciergeDrawer({
  open,
  onToggle,
  user,
  aiEngine,
  onSelectRouteFromAi,
  onBookingChanged,
  onOpenTicket,
}: Props) {
  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Namaste! Main **Voya AI** hoon. Mujhse booking doubts, 3D website guide, ya koi bhi random doubt puch sakte ho — aur bolo toh main aapke liye **Bus / Train / Flight ticket book** bhi kar dunga!',
      engine: aiEngine,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [interactionId, setInteractionId] = useState<string | undefined>(undefined);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: AiMessage = {
      id: `${Date.now()}-u`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.aiChat({
        message: trimmed,
        previousInteractionId: interactionId,
      });
      if (res.interactionId) setInteractionId(res.interactionId);

      const botMsg: AiMessage = {
        id: `${Date.now()}-a`,
        role: 'assistant',
        text: res.reply,
        engine: res.engine,
        actions: res.actions,
        toolsUsed: res.toolsUsed,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);

      for (const act of res.actions) {
        if (act.type === 'BOOKING_CONFIRMED' && act.booking) {
          onBookingChanged(act.booking);
        } else if (act.type === 'BOOKING_CANCELLED') {
          onBookingChanged();
        }
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach Voya AI right now.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={onToggle}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500 text-slate-950 font-bold shadow-2xl shadow-cyan-500/30 hover:scale-105 transition cursor-pointer"
        >
          <Bot className="w-5 h-5" />
          <span className="text-sm">Ask Voya AI / Book Ticket</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] sm:w-[420px] h-[590px] max-h-[82vh] glass-panel rounded-3xl flex flex-col overflow-hidden border border-cyan-400/30">
          {/* Header */}
          <div className="px-4 py-3.5 bg-slate-100/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center text-slate-950">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  Voya AI Concierge
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/35 text-cyan-700 dark:text-cyan-300 font-mono">
                    {aiEngine === 'gemini-4-hydrogen' ? 'Gemini 4' : 'Local AI'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {user ? `Booking active for ${user.name}` : 'Sign in to book tickets via AI'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggle}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-cyan-500 text-slate-950 font-medium rounded-br-sm'
                      : 'bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>

                {/* Action Cards triggered by AI tools */}
                {m.actions?.map((act, idx) => {
                  if (act.type === 'ROUTES_FOUND' && act.routes?.length) {
                    return (
                      <div key={idx} className="mt-2 w-full space-y-1.5">
                        {act.routes.slice(0, 3).map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => onSelectRouteFromAi(r)}
                            className="w-full text-left p-2.5 rounded-xl bg-white dark:bg-slate-900/95 border border-cyan-500/30 dark:border-cyan-400/25 hover:border-cyan-500/70 transition flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div>
                              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                                {r.carrier} ({r.code})
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {r.origin} → {r.destination} • {r.travelDate} • {r.departureTime}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-bold text-cyan-600 dark:text-cyan-300">₹{r.basePrice}</div>
                              <div className="text-[10px] text-emerald-600 dark:text-emerald-400">Open 3D Seats</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    );
                  }

                  if (act.type === 'BOOKING_CONFIRMED' && act.booking) {
                    const b = act.booking;
                    return (
                      <div
                        key={idx}
                        className="mt-2 w-full p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between font-bold text-emerald-200">
                          <span className="flex items-center gap-1.5">
                            <Ticket className="w-4 h-4" />
                            Ticket Confirmed!
                          </span>
                          <span className="font-mono">{b.pnr}</span>
                        </div>
                        <div className="text-slate-200">
                          {b.carrier} • {b.origin} → {b.destination} ({b.travelDate})
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-300">Seats: {b.seats.join(', ')}</span>
                          <button
                            type="button"
                            onClick={() => onOpenTicket(b)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 font-bold text-[11px] cursor-pointer"
                          >
                            View 3D Ticket
                          </button>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            ))}

            {loading && (
              <div className="text-xs text-cyan-300 animate-pulse px-2">
                Voya AI is thinking & checking live inventory...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Suggestions */}
          <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => void sendMessage(s)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-300/70 dark:border-white/10 hover:border-cyan-500/50 text-[11px] text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-slate-950/70 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask any doubt or say 'book flight DEL to BOM'..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-3.5 rounded-xl bg-cyan-500 text-slate-950 font-bold hover:brightness-110 disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

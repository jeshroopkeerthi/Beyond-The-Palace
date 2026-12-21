import { Bot, Plus, Send, Sparkles, User } from 'lucide-react';
import { type FormEvent, useRef, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { PALACE_COORDS } from '../data/seed';
import { formatDistance, formatINR } from '../lib/format';
import { haversineMeters } from '../lib/routing';
import type { Spot } from '../types';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  suggestedSpots?: Spot[];
}

const QUICK_PROMPTS = [
  'Plan a half-day heritage trip',
  'Artisan shops within 2 km',
  'Where can I eat near the palace?',
  'Plan a full 1-day Mysuru route',
  'Budget stops under ₹1000',
  'Top rated places',
];

function buildPlannerReply(
  question: string,
  spots: Spot[],
  getSpotRating: (id: string) => { average: number; count: number },
): { text: string; suggestedSpots: Spot[] } {
  const q = question.toLowerCase();

  if (spots.length === 0) {
    return {
      text: 'No Mysuru places are loaded yet. Refresh your connection to Supabase and ask me again!',
      suggestedSpots: [],
    };
  }

  const withDist = spots.map((s) => ({
    spot: s,
    dist: haversineMeters(PALACE_COORDS, s.geo),
    rating: getSpotRating(s.id),
  }));

  // Artisan shops within 2 km
  if (q.includes('2 km') || q.includes('2km') || q.includes('artisan') || q.includes('craft') || q.includes('shop')) {
    const nearbyCrafts = withDist
      .filter((x) => x.spot.category === 'craft' && x.dist <= 2000)
      .sort((a, b) => a.dist - b.dist);

    if (nearbyCrafts.length === 0) {
      return {
        text: 'I did not find any craft shops inside the 2 km radius right now. Try browsing all open spots in Discover!',
        suggestedSpots: [],
      };
    }

    const lines = nearbyCrafts.map(
      (x, idx) =>
        `${idx + 1}. ${x.spot.shortName} (${formatDistance(x.dist)}${
          x.spot.artifactPriceMin !== undefined && x.spot.artifactPriceMax !== undefined
            ? `, ${formatINR(x.spot.artifactPriceMin)}–${formatINR(x.spot.artifactPriceMax)}`
            : ''
        })`,
    );
    return {
      text: `Found ${nearbyCrafts.length} verified artisan shops within 2 km of Mysuru Palace (highlighted in red on the map):\n${lines.join('\n')}`,
      suggestedSpots: nearbyCrafts.map((x) => x.spot),
    };
  }

  // Food / eats / dosa / breakfast / sweet
  if (q.includes('eat') || q.includes('food') || q.includes('dosa') || q.includes('tiffin') || q.includes('sweet') || q.includes('breakfast')) {
    const eats = withDist
      .filter((x) => x.spot.category === 'food')
      .sort((a, b) => a.dist - b.dist);

    if (eats.length === 0) {
      return {
        text: 'No food stops are listed right now.',
        suggestedSpots: [],
      };
    }
    const lines = eats.map(
      (x, idx) => `${idx + 1}. ${x.spot.name} — ${x.spot.neighborhood} (${formatDistance(x.dist)})`,
    );
    return {
      text: `Here are the classic Mysuru heritage food stops near the palace:\n${lines.join('\n')}\nTip: Pair a morning tiffin stop with Devaraja Market before 10 AM.`,
      suggestedSpots: eats.map((x) => x.spot),
    };
  }

  // Budget / cheap / free / under
  if (q.includes('budget') || q.includes('cheap') || q.includes('free') || q.includes('under')) {
    const budgetStops = withDist
      .filter((x) => (x.spot.artifactPriceMin ?? x.spot.price) <= 1000)
      .sort((a, b) => (a.spot.artifactPriceMin ?? a.spot.price) - (b.spot.artifactPriceMin ?? b.spot.price))
      .slice(0, 5);

    const lines = budgetStops.map(
      (x, idx) =>
        `${idx + 1}. ${x.spot.shortName} (${
          x.spot.price === 0 ? 'Free entry' : formatINR(x.spot.price)
        }${
          x.spot.artifactPriceMin !== undefined && x.spot.artifactPriceMin > 0
            ? `, crafts from ${formatINR(x.spot.artifactPriceMin)}`
            : ''
        })`,
    );
    return {
      text: `Best budget-friendly heritage stops in Mysuru (entry or artifacts starting under ₹1,000):\n${lines.join('\n')}`,
      suggestedSpots: budgetStops.map((x) => x.spot),
    };
  }

  // Top rated
  if (q.includes('top') || q.includes('best') || q.includes('rate') || q.includes('recommend')) {
    const top = [...withDist]
      .sort((a, b) => {
        if (b.rating.average !== a.rating.average) return b.rating.average - a.rating.average;
        return a.dist - b.dist;
      })
      .slice(0, 4);

    const lines = top.map(
      (x, idx) =>
        `${idx + 1}. ${x.spot.shortName} — ${
          x.rating.count > 0 ? `${x.rating.average}★ (${x.rating.count})` : 'Featured'
        } · ${x.spot.neighborhood}`,
    );
    return {
      text: `Top suggested places based on traveler ratings and proximity:\n${lines.join('\n')}`,
      suggestedSpots: top.map((x) => x.spot),
    };
  }

  // Full 1-day loop
  if (q.includes('1-day') || q.includes('full') || q.includes('one day') || q.includes('whole day')) {
    const food = withDist.find((x) => x.spot.category === 'food')?.spot;
    const palace = withDist.find((x) => x.spot.shortName.toLowerCase().includes('palace'))?.spot;
    const market = withDist.find((x) => x.spot.shortName.toLowerCase().includes('market'))?.spot;
    const crafts = withDist.filter((x) => x.spot.category === 'craft').slice(0, 2).map((x) => x.spot);
    const evening = withDist.find((x) => x.spot.shortName.toLowerCase().includes('karanji') || x.spot.shortName.toLowerCase().includes('philomena'))?.spot;

    const picks = [food, market, palace, ...crafts, evening].filter((s): s is Spot => Boolean(s));
    const lines = picks.map((s, idx) => `${idx + 1}. ${s.shortName} (${s.duration} min)`);
    return {
      text: `Here is a relaxed full-day Mysuru heritage route (north-to-south to save travel time):\n${lines.join('\n')}\nStart around 8:00 AM with breakfast, hit the crafts in the afternoon, and finish before sunset.`,
      suggestedSpots: picks,
    };
  }

  // Half-day / morning / default smart route
  const ordered = [
    withDist.find((x) => x.spot.category === 'food')?.spot,
    withDist.find((x) => x.spot.category === 'heritage')?.spot,
    ...withDist.filter((x) => x.spot.category === 'craft' && x.dist <= 2000).slice(0, 2).map((x) => x.spot),
  ].filter((s): s is Spot => Boolean(s));

  const fallback = ordered.length > 0 ? ordered : spots.slice(0, 3);
  const totalMins = fallback.reduce((sum, s) => sum + s.duration, 0);
  const lines = fallback.map(
    (s, idx) => `${idx + 1}. ${s.shortName} — ${s.neighborhood} (${s.duration} min)`,
  );
  return {
    text: `Here is a smart ~${Math.round(totalMins / 60)} hour Mysuru heritage plan combining food, history, and nearby artisan shops:\n${lines.join('\n')}\nAsk me about "artisan shops within 2 km", "where to eat", "budget stops", or a "1-day route"!`,
    suggestedSpots: fallback,
  };
}

export function TripPlannerChatbot() {
  const { spots, loadTrailPreset, getSpotRating } = useAppState();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Namaskara! I’m your Mysuru Trip Planner. Tell me how much time you have, your budget, or what you’d like to explore — I’ll build a real heritage route from our verified database.',
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const reply = buildPlannerReply(trimmed, spots, getSpotRating);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      suggestedSpots: reply.suggestedSpots,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
    window.requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-paper">
      <div className="flex items-center justify-between border-b border-border/80 bg-[#3D462B] px-5 py-4 text-[#F9F6F0]">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-[#C69C46]/25 text-[#C69C46]">
            <Bot className="size-5" />
          </span>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#C69C46]">
              Live Trip Assistant
            </p>
            <h2 className="font-display text-lg font-medium leading-tight">
              Mysuru Route Planner
            </h2>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-[#C69C46]">
          <Sparkles className="size-3" /> {spots.length} places
        </span>
      </div>

      {/* Messages */}
      <div
        ref={listRef}
        className="hide-scrollbar max-h-80 space-y-3 overflow-y-auto bg-[#F9F6F0] p-4"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <span
              className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${
                msg.sender === 'user'
                  ? 'bg-[#0F1115] text-white'
                  : 'bg-[#C9982E]/20 text-[#0F1115]'
              }`}
            >
              {msg.sender === 'user' ? <User className="size-3.5" /> : <Bot className="size-3.5" />}
            </span>

            <div
              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-5 ${
                msg.sender === 'user'
                  ? 'rounded-tr-sm bg-[#0F1115] text-white'
                  : 'rounded-tl-sm border border-[#E4DFD4] bg-white text-[#0F1115] shadow-sm'
              }`}
            >
              <p className="whitespace-pre-line">{msg.text}</p>

              {msg.suggestedSpots && msg.suggestedSpots.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    void loadTrailPreset(
                      msg.suggestedSpots!.map((s) => s.id),
                      'Chatbot trip plan',
                    )
                  }
                  className="pressable mt-2.5 inline-flex min-h-8 items-center gap-1 rounded-full bg-[#0F1115] px-3 text-[10px] font-bold text-white"
                >
                  <Plus className="size-3 text-[#F0C259]" /> Add {msg.suggestedSpots.length} stops
                  to My Trail
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick prompt chips */}
      <div className="hide-scrollbar flex gap-1.5 overflow-x-auto border-t border-border/70 bg-card px-4 py-2.5">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
            className="pressable shrink-0 rounded-full border border-border bg-white px-3 py-1.5 text-[10px] font-bold text-[#0F1115] hover:border-[#C9982E]"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-border/70 bg-card p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about routes, food, budget, or artisan shops…"
          className="min-h-11 flex-1 rounded-full border border-[#E2E7EE] bg-[#F1F4F8] px-4 text-xs font-medium text-[#0F1115] placeholder:text-[#6B7280] focus:border-[#C9982E] focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="pressable flex size-11 shrink-0 items-center justify-center rounded-full bg-[#3D462B] text-[#F9F6F0] hover:bg-[#2F3721]"
        >
          <Send className="size-4" />
        </button>
      </form>
    </section>
  );
}

import { Bot, LoaderCircle, Plus, Send, Sparkles, User } from 'lucide-react';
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

const GEMINI_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim();

const QUICK_PROMPTS = [
  'Plan a half-day heritage trip',
  'Artisan shops within 2 km',
  'Where can I eat near the palace?',
  'Plan a full 1-day Mysuru route',
  'Budget stops under ₹1000',
  'Tell me about Ganjifa cards',
];

function buildLocalPlannerReply(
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

  if (q.includes('2 km') || q.includes('2km') || q.includes('artisan') || q.includes('craft') || q.includes('shop')) {
    const nearbyCrafts = withDist
      .filter((x) => x.spot.category === 'craft' && x.dist <= 2000)
      .sort((a, b) => a.dist - b.dist);

    if (nearbyCrafts.length === 0) {
      return {
        text: 'No craft shops are listed inside the 2 km radius right now. Try browsing all open spots in Discover!',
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

  if (q.includes('eat') || q.includes('food') || q.includes('dosa') || q.includes('tiffin') || q.includes('sweet') || q.includes('breakfast')) {
    const eats = withDist
      .filter((x) => x.spot.category === 'food')
      .sort((a, b) => a.dist - b.dist);
    const lines = eats.map(
      (x, idx) => `${idx + 1}. ${x.spot.name} — ${x.spot.neighborhood} (${formatDistance(x.dist)})`,
    );
    return {
      text: eats.length
        ? `Classic Mysuru heritage food stops near the palace:\n${lines.join('\n')}\nTip: Pair a morning tiffin stop with Devaraja Market before 10 AM.`
        : 'No food stops are listed right now.',
      suggestedSpots: eats.map((x) => x.spot),
    };
  }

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

  if (q.includes('1-day') || q.includes('full') || q.includes('one day') || q.includes('whole day')) {
    const food = withDist.find((x) => x.spot.category === 'food')?.spot;
    const palace = withDist.find((x) => x.spot.shortName.toLowerCase().includes('palace'))?.spot;
    const market = withDist.find((x) => x.spot.shortName.toLowerCase().includes('market'))?.spot;
    const crafts = withDist.filter((x) => x.spot.category === 'craft').slice(0, 2).map((x) => x.spot);
    const evening = withDist.find((x) => x.spot.shortName.toLowerCase().includes('karanji') || x.spot.shortName.toLowerCase().includes('philomena'))?.spot;

    const picks = [food, market, palace, ...crafts, evening].filter((s): s is Spot => Boolean(s));
    const lines = picks.map((s, idx) => `${idx + 1}. ${s.shortName} (${s.duration} min)`);
    return {
      text: `Relaxed full-day Mysuru heritage route (north-to-south to save travel time):\n${lines.join('\n')}`,
      suggestedSpots: picks,
    };
  }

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
    text: `Here is a smart ~${Math.max(1, Math.round(totalMins / 60))} hour Mysuru heritage plan:\n${lines.join('\n')}\n(Tip: Add VITE_GEMINI_API_KEY in Vercel/env to unlock full AI answers for any topic!)`,
    suggestedSpots: fallback,
  };
}

function matchMentionedSpots(replyText: string, spots: Spot[]): Spot[] {
  const lower = replyText.toLowerCase();
  return spots
    .filter(
      (s) =>
        lower.includes(s.shortName.toLowerCase()) ||
        (s.name.length > 4 && lower.includes(s.name.toLowerCase())),
    )
    .slice(0, 6);
}

async function askGemini(
  history: ChatMessage[],
  userQuestion: string,
  spots: Spot[],
  getSpotRating: (id: string) => { average: number; count: number },
): Promise<{ text: string; suggestedSpots: Spot[] }> {
  const catalog = spots
    .map((s) => {
      const dist = formatDistance(haversineMeters(PALACE_COORDS, s.geo));
      const rating = getSpotRating(s.id);
      const priceRange =
        s.artifactPriceMin !== undefined && s.artifactPriceMax !== undefined && s.artifactPriceMax > 0
          ? `artifacts ${formatINR(s.artifactPriceMin)}-${formatINR(s.artifactPriceMax)}`
          : s.price === 0
            ? 'free entry'
            : `entry ${formatINR(s.price)}`;
      return `- ${s.name} (${s.shortName}) | ${s.category} | ${s.neighborhood} | ${dist} from Palace | ${priceRange} | ${s.duration} min | ${rating.count > 0 ? `${rating.average}★` : 'new'}${s.giTagged ? ' | GI-tagged' : ''}`;
    })
    .join('\n');

  const systemPrompt = `You are the warm, concise, knowledgeable Mysuru Heritage Trip Planner assistant inside "Beyond the Palace".
Answer ANY question the user asks clearly, accurately, and practically (travel itineraries, Mysuru history, crafts, Ganjifa cards, silk weaving, food, weather, transport, budgets, timings, hidden gems, or general questions).
When recommending places to visit in Mysuru, prefer these real verified places from our live database whenever relevant (mention their exact names so our UI can let the user add them directly to My Trail):

${catalog}

Keep answers concise, scannable (use short bullet points or numbered steps when helpful), and friendly.`;

  const contents = [
    ...history.slice(-8).map((m) => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }],
    })),
    { role: 'user', parts: [{ text: userQuestion }] },
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY!)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 550,
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Gemini HTTP ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('')
      .trim() || '';

  if (!text) {
    throw new Error('Empty Gemini response');
  }

  return {
    text,
    suggestedSpots: matchMentionedSpots(text, spots),
  };
}

export function TripPlannerChatbot() {
  const { spots, loadTrailPreset, getSpotRating } = useAppState();
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: GEMINI_API_KEY
        ? 'Namaskara! I’m your Gemini-powered Mysuru Travel Assistant. Ask me anything — custom itineraries, hidden gems, artisan shops, local history, food, budgets, or craft stories!'
        : 'Namaskara! I’m your Mysuru Trip Planner. Tell me how much time you have, your budget, or what you’d like to explore — I’ll build a real heritage route from our verified database.',
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    window.requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    });
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setThinking(true);
    scrollToBottom();

    try {
      const reply = GEMINI_API_KEY
        ? await askGemini(messages, trimmed, spots, getSpotRating)
        : buildLocalPlannerReply(trimmed, spots, getSpotRating);

      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now() + 1}`,
          sender: 'bot',
          text: reply.text,
          suggestedSpots: reply.suggestedSpots,
        },
      ]);
    } catch {
      const fallback = buildLocalPlannerReply(trimmed, spots, getSpotRating);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now() + 1}`,
          sender: 'bot',
          text: fallback.text,
          suggestedSpots: fallback.suggestedSpots,
        },
      ]);
    } finally {
      setThinking(false);
      scrollToBottom();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-paper">
      <div className="flex items-center justify-between border-b border-border/80 bg-[#3B2416] px-5 py-4 text-[#F4EBD9]">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-[#B8893B]/25 text-[#B8893B]">
            <Bot className="size-5" />
          </span>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#B8893B]">
              {GEMINI_API_KEY ? 'Gemini AI Assistant' : 'Live Trip Assistant'}
            </p>
            <h2 className="font-display text-lg font-medium leading-tight">
              Mysuru Route Planner
            </h2>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-[#B8893B]">
          <Sparkles className="size-3" /> {spots.length} places
        </span>
      </div>

      {/* Messages */}
      <div
        ref={listRef}
        className="hide-scrollbar max-h-96 space-y-3 overflow-y-auto bg-[#F4EBD9] p-4"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <span
              className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${
                msg.sender === 'user'
                  ? 'bg-[#3B2416] text-[#F4EBD9]'
                  : 'bg-[#B8893B]/20 text-[#2A1A10]'
              }`}
            >
              {msg.sender === 'user' ? <User className="size-3.5" /> : <Bot className="size-3.5" />}
            </span>

            <div
              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-5 ${
                msg.sender === 'user'
                  ? 'rounded-tr-sm bg-[#3B2416] text-[#F4EBD9]'
                  : 'rounded-tl-sm border border-[#D4C3A4] bg-[#F8F1E2] text-[#2A1A10] shadow-sm'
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
                  className="squish-btn mt-2.5 inline-flex min-h-8 items-center gap-1 rounded-full bg-[#3B2416] px-3 text-[10px] font-bold text-[#F4EBD9]"
                >
                  <Plus className="size-3 text-[#B8893B]" /> Add {msg.suggestedSpots.length} stops
                  to My Trail
                </button>
              )}
            </div>
          </div>
        ))}

        {thinking && (
          <div className="flex items-center gap-2 text-xs italic text-[#5C4332]">
            <LoaderCircle className="size-3.5 animate-spin text-[#B8893B]" />
            Thinking through Mysuru...
          </div>
        )}
      </div>

      {/* Quick prompt chips */}
      <div className="hide-scrollbar flex gap-1.5 overflow-x-auto border-t border-border/70 bg-card px-4 py-2.5">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={thinking}
            onClick={() => void sendMessage(prompt)}
            className="squish-btn shrink-0 rounded-full border border-border bg-[#F8F1E2] px-3 py-1.5 text-[10px] font-bold text-[#2A1A10] hover:border-[#B8893B] disabled:opacity-50"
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
          disabled={thinking}
          placeholder="Ask anything about Mysuru, crafts, routes, or food…"
          className="min-h-11 flex-1 rounded-full border border-input bg-[#F8F1E2] px-4 text-xs font-medium text-[#2A1A10] placeholder:text-[#5C4332]/75 focus:border-[#B8893B] focus:bg-white focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={thinking || !input.trim()}
          aria-label="Send message"
          className="squish-btn flex size-11 shrink-0 items-center justify-center rounded-full bg-[#3B2416] text-[#F4EBD9] hover:bg-[#2A1A10] disabled:opacity-50"
        >
          <Send className="size-4" />
        </button>
      </form>
    </section>
  );
}

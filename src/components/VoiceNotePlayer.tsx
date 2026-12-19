import { Languages, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Spot } from '../types';

const WAVEFORM_BARS = [
  22, 35, 18, 42, 29, 48, 25, 38, 17, 45, 31, 51, 24, 39, 20, 47, 33, 27, 53, 36, 19, 43,
  29, 49, 23, 40, 18, 46, 32, 26, 50, 37, 21, 44, 28, 34,
];

export function VoiceNotePlayer({ spot }: { spot: Spot }) {
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    setPlaying(false);
    setSeconds(0);
    setShowTranscript(false);
  }, [spot.id]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev >= 59) {
          setPlaying(false);
          return 60;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  return (
    <section
      className="rounded-2xl border border-border bg-card p-4"
      aria-label="60-second artisan voice note"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="section-kicker text-live">Listen before you step in</p>
          <h3 className="mt-1 text-sm font-bold">A note from {spot.artisan.split(' ')[0]}</h3>
        </div>
        <span className="numeric rounded-full bg-background px-2.5 py-1 text-[10px] font-bold text-muted-foreground">
          ಕನ್ನಡ + EN
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            if (seconds >= 60) setSeconds(0);
            setPlaying((p) => !p);
          }}
          className="pressable flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
          aria-label={
            playing ? 'Pause voice note' : seconds >= 60 ? 'Replay voice note' : 'Play voice note'
          }
        >
          {playing ? (
            <Pause className="size-5 fill-current" />
          ) : seconds >= 60 ? (
            <RotateCcw className="size-5" />
          ) : (
            <Play className="ml-0.5 size-5 fill-current" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex h-14 items-center gap-[2px]" aria-hidden="true">
            {WAVEFORM_BARS.map((height, idx) => {
              const active = idx / WAVEFORM_BARS.length <= seconds / 60;
              return (
                <span
                  key={idx}
                  className={`w-full max-w-1 rounded-full ${active ? 'bg-primary' : 'bg-border'} ${
                    playing && active ? 'voice-wave' : ''
                  }`}
                  style={{ height: `${height}px`, animationDelay: `${(idx % 7) * 70}ms` }}
                />
              );
            })}
          </div>
          <input
            type="range"
            min="0"
            max="60"
            value={seconds}
            onChange={(e) => setSeconds(Number(e.target.value))}
            className="h-1 w-full cursor-pointer accent-primary"
            aria-label="Seek voice note"
          />
        </div>

        <span className="numeric w-8 text-right text-[10px] font-bold text-muted-foreground">
          0:{String(seconds).padStart(2, '0')}
        </span>
      </div>

      <button
        type="button"
        onClick={() => setShowTranscript((v) => !v)}
        aria-expanded={showTranscript}
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background text-[11px] font-bold text-primary"
      >
        <Languages className="size-4" />
        {showTranscript ? 'Hide transcript' : 'Read Kannada + English transcript'}
      </button>

      {showTranscript && (
        <div className="fade-enter mt-3 space-y-3 border-t border-border/70 pt-3 text-xs leading-6">
          <p lang="kn" className="text-foreground">
            {spot.kannadaTranscript}
          </p>
          <p className="text-muted-foreground">{spot.englishTranscript}</p>
        </div>
      )}
    </section>
  );
}

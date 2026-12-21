import {
  Award,
  BadgeCheck,
  BookOpen,
  Footprints,
  Landmark,
  Lock,
  MessageSquareHeart,
  Sparkles,
} from 'lucide-react';

interface BadgeItem {
  id: string;
  title: string;
  hint: string;
  unlocked: boolean;
  icon: typeof Award;
}

export function HeritageBadges({
  trailCount,
  visitedCount,
  palacesFilled,
  hasGiInTrail,
  reviewCount,
  bookingCount,
}: {
  trailCount: number;
  visitedCount: number;
  palacesFilled: number;
  hasGiInTrail: boolean;
  reviewCount: number;
  bookingCount: number;
}) {
  const badges: BadgeItem[] = [
    {
      id: 'first-step',
      title: 'First Footstep',
      hint: 'Add 1 stop to your trail',
      unlocked: trailCount >= 1,
      icon: Footprints,
    },
    {
      id: 'explorer',
      title: 'Palace Explorer',
      hint: 'Mark 1 stop as visited',
      unlocked: visitedCount >= 1,
      icon: Landmark,
    },
    {
      id: 'royal-finisher',
      title: 'Royal Finisher',
      hint: 'Fill a Mysuru Palace 100%',
      unlocked: palacesFilled >= 1,
      icon: Sparkles,
    },
    {
      id: 'gi-supporter',
      title: 'GI Supporter',
      hint: 'Add a GI-tagged studio',
      unlocked: hasGiInTrail,
      icon: BadgeCheck,
    },
    {
      id: 'reviewer',
      title: 'Local Reviewer',
      hint: 'Leave 1 shop review',
      unlocked: reviewCount >= 1,
      icon: MessageSquareHeart,
    },
    {
      id: 'patron',
      title: 'Direct Patron',
      hint: 'Book 1 direct studio visit',
      unlocked: bookingCount >= 1,
      icon: BookOpen,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="rounded-3xl border border-border bg-card p-5 shadow-paper">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="section-kicker text-primary">Stamp passport</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">Your heritage badges</h2>
        </div>
        <span className="numeric flex items-center gap-1 rounded-full bg-ochre-soft px-3 py-1.5 text-[10px] font-extrabold text-primary">
          <Award className="size-3.5 text-heritage" />
          {unlockedCount} / {badges.length}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {badges.map((badge) => {
          const Icon = badge.icon;
          return (
            <div
              key={badge.id}
              className={`rounded-2xl border p-3 text-center transition-all duration-300 ${
                badge.unlocked
                  ? 'stamp-pop border-heritage/50 bg-ochre-soft/60 shadow-paper'
                  : 'border-border/70 bg-background opacity-65'
              }`}
            >
              <span
                className={`mx-auto flex size-10 items-center justify-center rounded-full ${
                  badge.unlocked
                    ? 'bg-primary text-heritage'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {badge.unlocked ? <Icon className="size-5" /> : <Lock className="size-4" />}
              </span>
              <p className="mt-2 text-xs font-extrabold leading-4">{badge.title}</p>
              <p className="mt-1 text-[10px] leading-4 text-muted-foreground">{badge.hint}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

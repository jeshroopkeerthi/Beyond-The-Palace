import { X } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';

export function SheetModal({
  title,
  onClose,
  children,
  variant = 'drawer',
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  variant?: 'drawer' | 'modal';
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const isDrawer = variant === 'drawer';

  return (
    <div
      className={`fade-enter fixed inset-0 z-[1100] flex bg-foreground/50 backdrop-blur-[3px] ${
        isDrawer
          ? 'items-end justify-center md:items-stretch md:justify-end'
          : 'items-center justify-center p-4'
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`drawer-enter relative flex w-full flex-col overflow-hidden bg-popover shadow-lifted ${
          isDrawer
            ? 'max-h-[92vh] rounded-t-[28px] md:h-full md:max-h-none md:max-w-md md:rounded-none'
            : 'max-h-[90vh] max-w-sm rounded-[28px]'
        }`}
      >
        <div className="flex min-h-16 shrink-0 items-center justify-between border-b border-border/70 bg-popover/95 px-5 backdrop-blur">
          <div>
            <p className="section-kicker text-primary">Beyond the Palace</p>
            <h2 className="mt-0.5 max-w-[280px] truncate font-display text-lg font-semibold">
              {title}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="pressable flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-secondary"
            aria-label={`Close ${title}`}
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="hide-scrollbar flex-1 overflow-y-auto">{children}</div>
      </section>
    </div>
  );
}

import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="section-kicker">Wrong turn, new story</p>
        <h1 className="mt-3 font-display text-7xl font-semibold text-primary">404</h1>
        <h2 className="mt-4 font-display text-2xl font-semibold">
          This lane doesn’t lead anywhere.
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Let’s take you back to Mysuru’s living craft trail.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Return to the palace
          </Link>
        </div>
      </div>
    </div>
  );
}

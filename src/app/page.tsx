import Link from "next/link";

export default function LandingPage() {
  return (
    <main>
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <span className="text-lg font-medium">ContractLens</span>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-muted hover:text-ink">
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90"
          >
            Get started
          </Link>
        </div>
      </nav>

      <section className="mx-auto max-w-3xl px-6 pb-24 pt-16 text-center">
        <h1 className="text-4xl font-medium leading-tight sm:text-5xl">
          Find the clauses that matter before you sign
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
          Upload a contract PDF. ContractLens reads it, flags the clauses worth a
          second look, and explains the risk in plain English — with a page
          reference, not just a highlight.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/register"
            className="rounded bg-accent px-6 py-3 font-medium text-white hover:bg-accent/90"
          >
            Analyze your first contract
          </Link>
          <Link
            href="/login"
            className="rounded border border-line px-6 py-3 font-medium hover:bg-surface"
          >
            View demo login
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 sm:grid-cols-3">
        <div className="rounded-card border border-line bg-surface p-6">
          <p className="text-sm font-medium text-accent">Upload</p>
          <p className="mt-2 text-sm text-muted">
            Drop in any contract PDF — vendor agreements, leases, employment
            contracts, NDAs.
          </p>
        </div>
        <div className="rounded-card border border-line bg-surface p-6">
          <p className="text-sm font-medium text-accent">Analyze</p>
          <p className="mt-2 text-sm text-muted">
            Every meaningful clause is extracted and scored high, medium, or low
            risk, with a plain-English reason.
          </p>
        </div>
        <div className="rounded-card border border-line bg-surface p-6">
          <p className="text-sm font-medium text-accent">Review</p>
          <p className="mt-2 text-sm text-muted">
            Jump straight to what needs a lawyer's eye instead of reading all
            fourteen pages yourself.
          </p>
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-xs text-muted">
        Built for the Digital Heroes Full Stack Developer trial task.
      </footer>
    </main>
  );
}

import Link from "next/link";

const FEATURES = [
  {
    title: "Behavioral",
    body: "STAR-method coaching on questions like 'Tell me about a time you led through ambiguity.'",
  },
  {
    title: "Open-ended case",
    body: "Reason out loud through product, business, or technical scenarios. Get feedback on structure and prioritization.",
  },
  {
    title: "Situational judgment",
    body: "Hypothetical workplace dilemmas with stakeholder tradeoffs. Sharpen your judgment.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-16">
      <header className="mb-16">
        <div className="text-xs font-medium uppercase tracking-widest text-accent-600">
          AI Interview Simulator
        </div>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Practice the questions you'll actually be asked.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-600">
          Generate behavioral, case, and situational interview questions tailored to
          your background and a specific job. Answer in your own words or pick from
          multiple choice. Get specific, STAR-aware feedback in seconds.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/interview"
            className="inline-flex items-center gap-2 rounded-xl bg-accent-600 px-5 py-3 text-sm font-medium text-white shadow-soft transition hover:bg-accent-700"
          >
            Start practicing →
          </Link>
          <a
            href="https://docs.anthropic.com/"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-slate-500 underline-offset-4 hover:text-slate-700 hover:underline"
          >
            Powered by Claude
          </a>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
          >
            <div className="text-sm font-semibold text-slate-900">{f.title}</div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.body}</p>
          </div>
        ))}
      </section>

      <section className="mt-16 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
        <div className="text-sm font-semibold text-slate-900">How it works</div>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-600">
          <li>Pick a category, difficulty, and (optionally) paste a job description or URL.</li>
          <li>Answer each question — type freely, or pick from four multiple-choice options.</li>
          <li>Get streaming, role-aware feedback. Behavioral answers get a STAR breakdown.</li>
          <li>Review the whole session at the end.</li>
        </ol>
        <p className="mt-4 text-xs text-slate-500">
          Personalize results by editing <code className="rounded bg-slate-100 px-1 py-0.5">CLAUDE.md</code> in
          the project root with your background, target roles, and goals.
        </p>
      </section>

      <footer className="mt-auto pt-16 text-xs text-slate-400">
        Built with Next.js and the Anthropic API. Set <code>ANTHROPIC_API_KEY</code> in your environment to run.
      </footer>
    </main>
  );
}

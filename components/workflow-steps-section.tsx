import { WORKFLOW_STEPS } from '@/lib/home-content';

export function WorkflowStepsSection() {
  return (
    <section
      id="section-langkah"
      className="mx-auto max-w-6xl scroll-mt-36 space-y-6 px-4 sm:px-6 md:scroll-mt-44 lg:px-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-1 text-xs font-bold uppercase tracking-wider text-secondary">Aliran Kerja Digital</div>
        <h2 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
          8 Langkah Mudah Pengurusan Korban
        </h2>
        <p className="mt-2 text-xs text-on-surface-variant md:text-sm">
          Dari pemilihan ternakan hingga penerimaan e-Sijil rasmi, setiap proses diuruskan secara
          sistematik berpandu piawaian Syariah.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {WORKFLOW_STEPS.map((step) => (
          <div
            key={step.step}
            className="flex flex-col justify-between space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-5 shadow-xs transition-colors hover:border-primary/40 hover:shadow-sm"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-container font-mono text-xs font-bold text-primary">
                  {step.step}
                </span>
                <span className="material-symbols-outlined text-2xl text-primary">{step.icon}</span>
              </div>
              <h4 className="font-display text-sm font-bold text-on-surface">{step.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-on-surface-variant">{step.desc}</p>
            </div>
            <div className="pt-2 text-[11px] font-bold text-secondary">{step.tag}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

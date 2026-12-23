'use client';

import { useState } from 'react';
import type { Locale } from '@/i18n/config';
import { workshop } from '@/data/workshop';

export default function ProductionSteps({ locale, stages }: { locale: Locale; stages: string[][] }) {
  const [step, setStep] = useState(0);
  const t = workshop[locale];
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-brand-sand bg-white md:grid-cols-[2fr_3fr]">
      <div className="grid grid-cols-2 gap-1 p-3 md:grid-cols-1 md:p-5">
        {stages.map(([title], i) => (
          <button
            key={title}
            onClick={() => setStep(i)}
            aria-pressed={i === step}
            className="flex items-center gap-2 rounded-xl px-2 py-4 text-start text-sm font-medium text-brand-dark hover:bg-brand-cream aria-pressed:bg-brand-green aria-pressed:text-white md:gap-4 md:px-5"
          >
            <span className="text-xs tabular-nums opacity-80">0{i + 1}</span>
            {title}
          </button>
        ))}
      </div>
      <div className="flex flex-col justify-between bg-brand-cream p-6 sm:p-10">
        <div aria-live="polite">
          <div className="mb-7 flex gap-2" aria-hidden="true">
            {stages.map(([name], i) => (
              <span
                key={name}
                className={'h-1 flex-1 rounded ' + (i <= step ? 'bg-brand-green' : 'bg-brand-sand')}
              />
            ))}
          </div>
          <span dir="ltr" className="text-sm font-semibold tracking-widest text-brand-green">
            0{step + 1} / 06
          </span>
          <h2 className="mt-3 font-display text-3xl font-semibold text-brand-dark">{stages[step][0]}</h2>
          <p className="mt-3 leading-relaxed text-stone-700">{stages[step][1]}</p>
          <div className="my-7 border-s-2 border-brand-accent ps-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-green">{t.focus}</h3>
            <p className="mt-1 text-sm">{t.checks[step]}</p>
          </div>
        </div>
        <button
          onClick={() => setStep((step + 1) % stages.length)}
          className="self-start rounded-full border border-brand-green px-5 py-3 text-sm font-semibold text-brand-green hover:bg-brand-green hover:text-white"
        >
          {step === stages.length - 1 ? t.first : t.next}{' '}
          <span aria-hidden="true" className="inline-block rtl:rotate-180">
            →
          </span>
        </button>
      </div>
    </div>
  );
}

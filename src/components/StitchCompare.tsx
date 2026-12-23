'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Locale } from '@/i18n/config';

type Sample = { file: string; title: string; text: string };

export default function StitchCompare({ locale, options }: { locale: Locale; options: Sample[] }) {
  const [pair, setPair] = useState([0, 6]);
  const [reverse, setReverse] = useState([false, false]);
  const [compare, back, front] = {
    tr: ['İki deseni karşılaştır', 'Arka yüzü gör', 'Ön yüzü gör'],
    en: ['Compare two stitches', 'Show back', 'Show front'],
    ar: ['قارن بين غرزتين', 'عرض الخلف', 'عرض الوجه'],
    zh: ['对比两种针法', '查看反面', '查看正面'],
  }[locale];
  return (
    <div className="my-8">
      <h3 className="mb-4 font-display text-xl font-semibold">{compare}</h3>
      <div className="grid grid-cols-2 gap-3 sm:gap-7">
        {pair.map((id, i) => {
          const { file, title, text } = options[id];
          return (
            <article key={i} className="min-w-0">
              <select
                aria-label={compare + ' ' + (i + 1)}
                className="mb-3 w-full rounded-lg border border-brand-sand-dark bg-white p-3 text-sm font-semibold text-brand-green"
                value={id}
                onChange={(e) => {
                  setPair(pair.map((n, j) => (i === j ? Number(e.target.value) : n)));
                  setReverse(reverse.map((v, j) => (j === i ? false : v)));
                }}
              >
                {options.map((item, n) => (
                  <option key={item.file} disabled={n === pair[1 - i]} value={n}>
                    {item.title}
                  </option>
                ))}
              </select>
              <div className="relative aspect-square overflow-hidden rounded-xl bg-brand-sand sm:aspect-[4/3]">
                <Image
                  src={'/images/stitches/' + (reverse[i] ? file.replace('front', 'back') : file)}
                  alt={title}
                  fill
                  sizes="(max-width: 1280px) 46vw, 590px"
                  className="object-cover"
                  style={
                    file === 'Argyle-sock.jpg'
                      ? { transform: 'scale(2.15)', transformOrigin: '34% 26%' }
                      : undefined
                  }
                />
                {file.includes('milano') && (
                  <button
                    className="absolute bottom-2 start-2 rounded-full bg-white px-3 py-2 text-xs text-brand-green"
                    onClick={() => setReverse(reverse.map((v, j) => (j === i ? !v : v)))}
                  >
                    {reverse[i] ? front : back}
                  </button>
                )}
              </div>
              <p aria-live="polite" className="mt-4 text-sm leading-relaxed text-stone-700">
                {text}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}

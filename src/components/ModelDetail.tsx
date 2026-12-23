'use client';

import Link from 'next/link';
import type { KnitwearModel } from '@/types';
import { useState, type CSSProperties } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RevealOnScroll } from '@/components/Motion';

interface ModelDetailDict {
  backToCollections: string;
  availableColours: string;
  requestProduction: string;
  orderSample: string;
  tabs: { overview: string; technical: string; gallery: string };
  overviewExtra: string;
  technicalEmpty: string;
}

export default function ModelDetail({
  model,
  dict,
  locale,
}: {
  model: KnitwearModel;
  dict: ModelDetailDict;
  locale: string;
}) {
  const [activeColor, setActiveColor] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'technical' | 'gallery'>('overview');
  const [colorImageIdx, setColorImageIdx] = useState(0);

  const colorImages =
    model.colors[activeColor]?.images ??
    (model.colors[activeColor]?.image ? [model.colors[activeColor].image] : []);

  const activeImage = colorImages[colorImageIdx] || model.colors[activeColor]?.image || model.image;

  const handleColorChange = (index: number) => {
    setActiveColor(index);
    setColorImageIdx(0);
  };

  const tabs = ['overview', 'technical', 'gallery'] as const;

  return (
    <div className="container-xl section-padding">
      <div className="grid gap-12 lg:grid-cols-2">
        <RevealOnScroll>
          <div className="space-y-3">
            <div className="relative h-[360px] overflow-hidden rounded-2xl bg-brand-cream sm:h-[460px] lg:h-[620px] xl:h-[720px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeImage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex h-full w-full items-center justify-center p-4 sm:p-6"
                >
                  {activeImage ? (
                    <img
                      src={activeImage}
                      alt={model.name}
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                      className="h-full w-full object-contain object-center"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg text-brand-grey">
                      {model.name}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div
                className="absolute inset-0 rounded-2xl ring-2 ring-inset"
                style={{ '--tw-ring-color': model.colors[activeColor]?.hex } as CSSProperties}
              />

              {colorImages.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setColorImageIdx((prev) => (prev - 1 + colorImages.length) % colorImages.length)
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-3 text-brand-dark shadow-md transition-colors hover:bg-white"
                    aria-label="Önceki görsel"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setColorImageIdx((prev) => (prev + 1) % colorImages.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-3 text-brand-dark shadow-md transition-colors hover:bg-white"
                    aria-label="Sonraki görsel"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                    {colorImageIdx + 1} / {colorImages.length}
                  </div>
                </>
              )}
            </div>

            {colorImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {colorImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setColorImageIdx(index)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      colorImageIdx === index
                        ? 'border-brand-accent-dark ring-1 ring-brand-accent'
                        : 'border-transparent opacity-70 hover:border-brand-sand-dark hover:opacity-100'
                    }`}
                  >
                    <img src={image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={0.15}>
          <Link
            href={`/${locale}/collections`}
            className="mb-4 inline-flex items-center gap-1 text-xs text-brand-grey transition-colors hover:text-brand-green"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            {dict.backToCollections}
          </Link>

          <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">{model.name}</h1>
          <p className="mt-1 text-brand-accent-dark">{model.tagline}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {model.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-brand-cream-dark px-3 py-1 text-xs uppercase tracking-wider text-brand-grey"
              >
                {tag}
              </span>
            ))}
          </div>

          <p className="mt-6 leading-relaxed text-brand-grey">{model.description}</p>
          {locale === 'tr' && (
            <p className="mt-4 leading-relaxed text-brand-grey">
              {model.name} modelini markanız için üretmek ister misiniz? Numune ve üretim teklifi için
              renk, beden ve adet bilgilerinizi İstanbul’daki ekibimizle paylaşın.
            </p>
          )}

          <div className="mt-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-grey-light">
              {dict.availableColours}
            </p>
            <div className="flex gap-3">
              {model.colors.map((color, index) => (
                <button
                  key={color.hex}
                  onClick={() => handleColorChange(index)}
                  className={`group relative h-11 w-11 rounded-full border-2 transition-all ${
                    activeColor === index
                      ? 'scale-110 border-brand-accent-dark'
                      : 'border-transparent hover:border-brand-sand-dark'
                  }`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                >
                  {activeColor === index && (
                    <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] text-brand-grey-light">
                      {color.name}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/contact`}
              className="group inline-flex items-center gap-2 rounded-full bg-brand-accent px-8 py-3.5 text-sm font-semibold text-white transition-all hover:bg-brand-accent-light hover:shadow-glow"
            >
              {dict.requestProduction}
              <svg
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <Link
              href={`/${locale}/contact`}
              className="inline-flex items-center rounded-full border border-brand-sand px-8 py-3.5 text-sm font-medium text-brand-dark transition-all hover:border-brand-sand-dark hover:text-brand-green"
            >
              {dict.orderSample}
            </Link>
          </div>
        </RevealOnScroll>
      </div>

      <div className="mt-20">
        <div className="flex gap-8 border-b border-brand-sand">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative pb-3 pt-3 text-sm font-medium capitalize transition-colors ${
                activeTab === tab ? 'text-brand-dark' : 'text-brand-grey hover:text-brand-dark'
              }`}
            >
              {dict.tabs[tab]}
              {activeTab === tab && (
                <motion.div
                  layoutId="model-tab-underline"
                  className="absolute bottom-0 left-0 h-0.5 w-full bg-brand-accent-dark"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="pt-8"
          >
            {activeTab === 'overview' && (
              <div className="max-w-2xl space-y-4 leading-relaxed text-brand-grey">
                <p>{model.description}</p>
                <p>{dict.overviewExtra}</p>
              </div>
            )}

            {activeTab === 'technical' && (
              <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
                {model.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between rounded-xl bg-brand-cream px-6 py-4"
                  >
                    <span className="text-sm text-brand-grey">{spec.label}</span>
                    <span className="font-display text-sm font-semibold text-brand-dark">{spec.value}</span>
                  </div>
                ))}
                {model.specs.length === 0 && (
                  <p className="col-span-2 text-sm text-brand-grey">{dict.technicalEmpty}</p>
                )}
              </div>
            )}

            {activeTab === 'gallery' && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(model.gallery.length > 0 ? model.gallery : [model.image]).map((src, index) => (
                  <div
                    key={index}
                    className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-brand-cream"
                  >
                    {src && (
                      <img
                        src={src}
                        alt={`${model.name} ${index + 1}`}
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

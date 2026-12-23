import Link from 'next/link';
import { workshop } from '@/data/workshop';
import type { Metadata } from 'next';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import Navbar from '@/components/Navbar';
import PageHero from '@/components/PageHero';
import Footer from '@/components/Footer';
import KnitwearViewer from '@/components/KnitwearViewer';
import { RevealOnScroll } from '@/components/Motion';

export async function generateMetadata({ params }: { params: { locale: Locale } }): Promise<Metadata> {
  return {
    title: workshop[params.locale].cards[0][0],
    alternates: {
      canonical: `https://www.akarorme.com/${params.locale}/technology/viewer`,
      languages: Object.fromEntries(
        ['tr', 'en', 'ar', 'zh'].map((lang) => [lang, `https://www.akarorme.com/${lang}/technology/viewer`]),
      ),
    },
    description: workshop[params.locale].cards[0][1],
  };
}

export default async function ViewerPage({ params }: { params: { locale: Locale } }) {
  const dict = await getDictionary(params.locale);
  const t = dict.viewer;

  return (
    <>
      <Navbar locale={params.locale} dict={{ nav: dict.nav }} />
      <main>
        <PageHero
          title={t.heroTitle}
          highlight={t.heroHighlight}
          subtitle={workshop[params.locale].cards[0][1]}
          breadcrumbs={[
            { label: dict.common.home, href: `/${params.locale}` },
            { label: dict.common.technology, href: `/${params.locale}/technology` },
            { label: t.breadcrumb },
          ]}
        />

        <section className="section-padding">
          <div className="container-xl">
            <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-start">
              <RevealOnScroll>
                <KnitwearViewer
                  locale={params.locale}
                  dict={{ ...dict.knitwearViewer, infoDesc: workshop[params.locale].note }}
                />
              </RevealOnScroll>

              <RevealOnScroll delay={0.15}>
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-brand-dark md:text-3xl">
                      {workshop[params.locale].cards[0][0]}
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {t.features.map((f) => (
                      <div
                        key={f.title}
                        className="rounded-xl border border-brand-sand/60 bg-brand-cream p-4"
                      >
                        <h4 className="mb-1 text-xs font-semibold text-brand-dark">{f.title}</h4>
                        <p className="text-sm leading-relaxed text-stone-600">{f.desc}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-brand-accent/10 bg-brand-accent/5 p-4">
                    <h4 className="mb-1 text-xs font-semibold text-brand-accent-dark">
                      {workshop[params.locale].sample}
                    </h4>
                    <p className="text-sm leading-relaxed text-stone-600">{workshop[params.locale].note}</p>
                  </div>
                </div>
              </RevealOnScroll>
            </div>
          </div>
        </section>
        <div className="container-xl flex flex-wrap justify-center gap-3 pb-16">
          <Link
            className="rounded-full bg-brand-green px-6 py-3 text-sm font-semibold text-white"
            href={`/${params.locale}/contact`}
          >
            {workshop[params.locale].sample}
          </Link>
          <Link
            className="rounded-full border border-brand-sand-dark px-6 py-3 text-sm font-semibold text-brand-green"
            href={`/${params.locale}/technology`}
          >
            {dict.common.technology}
          </Link>
        </div>
      </main>
      <Footer locale={params.locale} dict={{ nav: dict.nav, footer: dict.footer }} />
    </>
  );
}

import Link from 'next/link';
import { workshop } from '@/data/workshop';
import KnitGuide from '@/components/KnitGuide';
import type { Metadata } from 'next';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import Navbar from '@/components/Navbar';
import PageHero from '@/components/PageHero';
import Footer from '@/components/Footer';
import KnitPatternExplorer from '@/components/KnitPatternExplorer';
import { RevealOnScroll } from '@/components/Motion';

export async function generateMetadata({ params }: { params: { locale: Locale } }): Promise<Metadata> {
  return {
    title: workshop[params.locale].cards[1][0],
    alternates: {
      canonical: `https://www.akarorme.com/${params.locale}/technology/patterns`,
      languages: Object.fromEntries(
        ['tr', 'en', 'ar', 'zh'].map((lang) => [
          lang,
          `https://www.akarorme.com/${lang}/technology/patterns`,
        ]),
      ),
    },
    description: workshop[params.locale].cards[1][1],
  };
}

export default async function PatternExplorerPage({ params }: { params: { locale: Locale } }) {
  const dict = await getDictionary(params.locale);
  const t = dict.patterns;

  return (
    <>
      <Navbar locale={params.locale} dict={{ nav: dict.nav }} />
      <main>
        <PageHero
          title={workshop[params.locale].cards[1][0]}
          highlight=""
          subtitle={workshop[params.locale].cards[1][1]}
          breadcrumbs={[
            { label: dict.common.home, href: `/${params.locale}` },
            { label: dict.common.technology, href: `/${params.locale}/technology` },
            { label: workshop[params.locale].cards[1][0] },
          ]}
        />

        <KnitGuide locale={params.locale} compare />
        <section className="section-padding">
          <div className="container-xl">
            <RevealOnScroll>
              <div className="mx-auto max-w-6xl">
                <KnitPatternExplorer locale={params.locale} />
              </div>
            </RevealOnScroll>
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

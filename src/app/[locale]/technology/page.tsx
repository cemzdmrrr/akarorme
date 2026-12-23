import Image from 'next/image';
import { workshop } from '@/data/workshop';
import type { Metadata } from 'next';
import Link from 'next/link';
import { locales, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import Navbar from '@/components/Navbar';
import PageHero from '@/components/PageHero';
import Footer from '@/components/Footer';
import { RevealOnScroll, StaggerContainer, StaggerItem } from '@/components/Motion';
import { getPersistedPages } from '@/lib/admin-blob-store';
import { DEFAULT_PAGE_CONTENT, getPageBySlug, getPageSectionContent } from '@/data/page-content';

export async function generateMetadata({ params }: { params: { locale: Locale } }): Promise<Metadata> {
  const dict = await getDictionary(params.locale);
  return {
    title: dict.technology.metaTitle,
    description: workshop[params.locale].intro,
    alternates: {
      canonical: `https://www.akarorme.com/${params.locale}/technology`,
      languages: Object.fromEntries(
        locales.map((locale) => [locale, `https://www.akarorme.com/${locale}/technology`]),
      ),
    },
  };
}

const covers = ['hero/hero-showcase', 'fabrics/cable-jacquard', 'factory/knitting-hall'];
const moduleHrefs = ['viewer', 'patterns', 'dashboard'] as const;

function parseTags(value: string, fallback: string[]): string[] {
  const tags = value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  return tags.length > 0 ? tags : fallback;
}

export default async function TechnologyPage({ params }: { params: { locale: Locale } }) {
  const dict = await getDictionary(params.locale);
  const pages = await getPersistedPages();
  const technologyPage = getPageBySlug(pages, 'technology');
  const t = workshop[params.locale];
  const defaults = getPageBySlug(DEFAULT_PAGE_CONTENT, 'technology');
  // Retain explicit admin edits while upgrading untouched legacy copy.
  function content(key: string, fallback: string) {
    const saved = getPageSectionContent(technologyPage, key, params.locale, '');
    return saved && saved !== getPageSectionContent(defaults, key, 'tr', '') ? saved : fallback;
  }
  const modules = t.cards.map(([title, description, action, ...tags], index) => {
    const prefix = 'module_' + (index + 1) + '_';
    return {
      title: content(prefix + 'title', title),
      description: content(prefix + 'description', description),
      action: content('launch_module', action),
      tags: parseTags(content(prefix + 'tags', tags.join(', ')), tags),
    };
  });

  return (
    <>
      <Navbar locale={params.locale} dict={{ nav: dict.nav }} />
      <main>
        <PageHero
          title={getPageSectionContent(
            technologyPage,
            'hero_title',
            params.locale,
            dict.technology.heroTitle,
          )}
          highlight={getPageSectionContent(
            technologyPage,
            'hero_highlight',
            params.locale,
            dict.technology.heroHighlight,
          )}
          subtitle={content('hero_subtitle', t.intro)}
          image={getPageSectionContent(
            technologyPage,
            'hero_image',
            params.locale,
            '/images/factory/yarn-warehouse.jpg',
          )}
          breadcrumbs={[
            { label: dict.common.home, href: `/${params.locale}` },
            { label: dict.common.technology },
          ]}
        />

        <section className="section-padding">
          <div className="container-xl">
            <RevealOnScroll>
              <div className="mb-8 max-w-2xl">
                <h2 className="font-display text-3xl font-bold text-brand-dark md:text-4xl">
                  {content('section_title', t.heading[0])}{' '}
                  <span className="accent">{content('section_highlight', t.heading[1])}</span>
                </h2>
                {content('section_description', '') && (
                  <p className="mt-4 text-stone-600">{content('section_description', '')}</p>
                )}
              </div>
            </RevealOnScroll>

            <StaggerContainer className="grid gap-6 md:grid-cols-3">
              {modules.map((module, index) => (
                <StaggerItem key={moduleHrefs[index]}>
                  <Link
                    href={`/${params.locale}/technology/${moduleHrefs[index]}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-sand bg-white transition-all duration-300 hover:border-brand-accent/20 hover:shadow-card-hover"
                  >
                    <div className="relative aspect-[8/5] overflow-hidden bg-brand-sand">
                      <Image
                        src={'/images/' + covers[index] + '.jpg'}
                        alt=""
                        fill
                        sizes="(min-width:1280px) 400px, (min-width:768px) 31vw, 94vw"
                        className="object-cover motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105"
                      />
                      <span className="absolute start-4 top-4 rounded-full bg-brand-green px-3 py-1 text-xs font-semibold text-white">
                        0{index + 1}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="mb-2 font-display text-xl font-bold text-brand-dark">{module.title}</h3>
                      <p className="mb-5 flex-1 text-sm leading-relaxed text-stone-600">
                        {module.description}
                      </p>
                      <div className="mb-4 flex flex-wrap gap-1.5">
                        {module.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-brand-cream-dark px-2.5 py-0.5 text-xs font-medium text-stone-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium text-brand-green transition-all group-hover:gap-3">
                        {module.action}
                        <svg
                          className="rtl:rotate-180"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      </main>
      <Footer locale={params.locale} dict={{ nav: dict.nav, footer: dict.footer }} />
    </>
  );
}

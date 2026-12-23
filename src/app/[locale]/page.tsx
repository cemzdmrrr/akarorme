import type { Metadata } from 'next';
import Link from 'next/link';
import { locales, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import BrandStory from '@/components/BrandStory';
import FabricCards from '@/components/FabricCards';
import KnitGuide from '@/components/KnitGuide';
import ModelGridClient from '@/components/ModelGridClient';
import CTASection from '@/components/CTASection';
import Footer from '@/components/Footer';
import { getServerFeaturedModels } from '@/data/models';
import { getPersistedFabrics, getPersistedPages } from '@/lib/admin-blob-store';
import { getPageBySlug, getPageSectionContent } from '@/data/page-content';

export const revalidate = 60; // ISR: revalidate every 60 seconds

const production = {
  tr: ['İstanbul’da Markalara Özel Fason Triko Üretimi', 'Kazak, hırka ve yelek koleksiyonlarınız için İstanbul’da numune geliştiriyor, düz örmeden konfeksiyon ve paketlemeye kadar üretimi üstleniyoruz.', 'Teklif almak için model görselinizi, iplik tercihinizi, beden dağılımını ve tahmini adedi paylaşın. Numune ve teslim takvimini birlikte planlayalım.', 'Üretim teklifi isteyin'],
  en: ['Private Label Knitwear Manufacturer in Istanbul, Turkey', 'We develop samples and manufacture sweaters, cardigans and knitted vests for fashion brands in Istanbul, from flat knitting to finishing and packing.', 'Send a sketch or technical pack with your preferred yarn, size range and estimated quantities. We can then discuss sampling and delivery dates for your collection.', 'Request a production quote'],
};

export async function generateMetadata({
  params,
}: {
  params: { locale: Locale };
}): Promise<Metadata> {
  const copy = params.locale === 'en' || params.locale === 'tr' ? production[params.locale] : null;
  return {
    ...(copy ? { title: { absolute: copy[0] + ' | Akar Örme' }, description: copy[1] } : {}),
    alternates: {
      canonical: `https://www.akarorme.com/${params.locale}`,
      languages: Object.fromEntries(
        locales.map((locale) => [locale, `https://www.akarorme.com/${locale}`]),
      ),
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: { locale: Locale };
}) {
  const dict = await getDictionary(params.locale);
  const featured = await getServerFeaturedModels();
  const fabrics = await getPersistedFabrics();
  const pages = await getPersistedPages();
  const homePage = getPageBySlug(pages, 'home');

  return (
    <>
      <Navbar locale={params.locale} dict={{ nav: dict.nav }} />
      <main>
        <HeroSection
          locale={params.locale}
          dict={{
            ...dict.hero,
            label: getPageSectionContent(homePage, 'hero_label', params.locale, dict.hero.label),
            heading1: getPageSectionContent(homePage, 'hero_heading1', params.locale, dict.hero.heading1),
            heading2: getPageSectionContent(homePage, 'hero_heading2', params.locale, dict.hero.heading2),
            highlight: getPageSectionContent(homePage, 'hero_highlight', params.locale, dict.hero.highlight),
            description: getPageSectionContent(homePage, 'hero_description', params.locale, dict.hero.description),
            cta1: getPageSectionContent(homePage, 'hero_cta_primary', params.locale, dict.hero.cta1),
            cta2: getPageSectionContent(homePage, 'hero_cta_secondary', params.locale, dict.hero.cta2),
            image: getPageSectionContent(homePage, 'hero_image', params.locale, '/images/hero/hero-showcase.jpg'),
            imageAlt: getPageSectionContent(homePage, 'hero_image_alt', params.locale, 'Premium triko kumaş dokusu'),
          }}
        />
        <BrandStory
          locale={params.locale}
          dict={{
            ...dict.brandStory,
            label: getPageSectionContent(homePage, 'brand_label', params.locale, dict.brandStory.label),
            heading: getPageSectionContent(homePage, 'brand_heading', params.locale, dict.brandStory.heading),
            highlight: getPageSectionContent(homePage, 'brand_highlight', params.locale, dict.brandStory.highlight),
            paragraph1: getPageSectionContent(homePage, 'brand_paragraph1', params.locale, dict.brandStory.paragraph1),
            paragraph2: getPageSectionContent(homePage, 'brand_paragraph2', params.locale, dict.brandStory.paragraph2),
            link: getPageSectionContent(homePage, 'brand_link_text', params.locale, dict.brandStory.link),
            images: [
              getPageSectionContent(homePage, 'brand_image_1', params.locale, '/images/brand/brand-1.jpg'),
              getPageSectionContent(homePage, 'brand_image_2', params.locale, '/images/brand/brand-2.jpg'),
              getPageSectionContent(homePage, 'brand_image_3', params.locale, '/images/brand/brand-3.jpg'),
            ],
          }}
        />
        {(!fabrics.length || (fabrics.length === 6 && fabrics.every(f => f.id.startsWith('flat-knit-')))) ? (
          <KnitGuide locale={params.locale} />
        ) : <FabricCards
          dict={{
            ...dict.fabricCards,
            label: getPageSectionContent(homePage, 'fabric_label', params.locale, dict.fabricCards.label),
            heading: getPageSectionContent(homePage, 'fabric_heading', params.locale, dict.fabricCards.heading),
            highlight: getPageSectionContent(homePage, 'fabric_highlight', params.locale, dict.fabricCards.highlight),
            description: getPageSectionContent(
              homePage,
              'fabric_description',
              params.locale,
              dict.fabricCards.description,
            ),
          }}
          fabrics={
            fabrics.length > 0
              ? fabrics.map((fabric) => ({
                  name: fabric.name,
                  gauge: fabric.gauge,
                  composition: fabric.composition,
                  description: fabric.description,
                  image: fabric.image,
                }))
              : dict.data.fabrics
          }
        />}
        <ModelGridClient staticModels={featured} dict={dict.modelGrid} locale={params.locale} onlyFeatured />
        {(params.locale === 'tr' || params.locale === 'en') && (
          <section className="mx-auto max-w-4xl px-6 py-14 text-brand-dark">
            <h2 className="font-display text-3xl font-semibold">{production[params.locale][0]}</h2>
            <p className="my-5 leading-relaxed">{production[params.locale][1]} {production[params.locale][2]}</p>
            <Link className="font-semibold underline underline-offset-4" href={`/${params.locale}/contact`}>{production[params.locale][3]}</Link>
          </section>
        )}
        <CTASection
          locale={params.locale}
          dict={{
            ...dict.cta,
            label: getPageSectionContent(homePage, 'cta_label', params.locale, dict.cta.label),
            heading: getPageSectionContent(homePage, 'cta_heading', params.locale, dict.cta.heading),
            highlight: getPageSectionContent(homePage, 'cta_highlight', params.locale, dict.cta.highlight),
            description: getPageSectionContent(homePage, 'cta_description', params.locale, dict.cta.description),
            button1: getPageSectionContent(homePage, 'cta_button_primary', params.locale, dict.cta.button1),
            button2: getPageSectionContent(homePage, 'cta_button_secondary', params.locale, dict.cta.button2),
          }}
        />
      </main>
      <Footer locale={params.locale} dict={{ nav: dict.nav, footer: dict.footer }} />
    </>
  );
}

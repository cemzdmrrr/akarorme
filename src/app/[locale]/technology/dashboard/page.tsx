import ProductionSteps from '@/components/ProductionSteps';
import Link from 'next/link';
import { workshop } from '@/data/workshop';
import type { Metadata } from 'next';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import Navbar from '@/components/Navbar';
import PageHero from '@/components/PageHero';
import Footer from '@/components/Footer';
import { RevealOnScroll } from '@/components/Motion';

export async function generateMetadata({ params }: { params: { locale: Locale } }): Promise<Metadata> {
  return {
    title: workshop[params.locale].cards[2][0],
    alternates: {
      canonical: `https://www.akarorme.com/${params.locale}/technology/dashboard`,
      languages: Object.fromEntries(
        ['tr', 'en', 'ar', 'zh'].map((lang) => [
          lang,
          `https://www.akarorme.com/${lang}/technology/dashboard`,
        ]),
      ),
    },
    description: workshop[params.locale].cards[2][1],
  };
}

export default async function DashboardPage({ params }: { params: { locale: Locale } }) {
  const dict = await getDictionary(params.locale);
  const t = dict.dashboard;
  const productionStages =
    params.locale === 'ar'
      ? [
          ['تطوير النموذج', 'تحديد شكل القطعة ومتطلبات العلامة التجارية.'],
          ['الحياكة المسطحة', 'حياكة الأجزاء بالخيط والغرزة والعيار المختار.'],
          ['التجميع', 'ربط أجزاء القطعة وخياطتها.'],
          ['الكي والتشطيب', 'إعطاء القطعة شكلها النهائي.'],
          ['مراقبة الجودة', 'فحص القياسات والمظهر والخياطة.'],
          ['التعبئة', 'تجهيز القطع المعتمدة للشحن.'],
        ]
      : params.locale === 'zh'
        ? [
            ['款式开发', '根据品牌需求确认款式和技术要求。'],
            ['横机编织', '使用选定的纱线、针法和针距编织衣片。'],
            ['缝合', '将各衣片套口并缝合成衣。'],
            ['熨烫与整理', '熨烫定型，完成后整理。'],
            ['质量检查', '检查尺寸、外观和做工。'],
            ['包装', '将合格成衣包装并准备发货。'],
          ]
        : params.locale === 'tr'
          ? [
              ['Model Geliştirme', 'Markanın koleksiyonuna ve teknik beklentilerine uygun ürün çalışması.'],
              ['Düz Triko Örme', 'Farklı iplik, desen ve incelik seçenekleriyle düz triko üretimi.'],
              ['Konfeksiyon', 'Örülen parçaların birleştirilmesi ve ürünün konfeksiyon işlemleri.'],
              ['Ütü ve Son İşlemler', 'Ürüne form kazandıran ütü ve gerekli son işlem uygulamaları.'],
              ['Kalite Kontrol', 'Ölçü, görünüm ve işçilik kontrollerinin titizlikle gerçekleştirilmesi.'],
              ['Paketleme', 'Onaylanan ürünlerin sevkiyata uygun biçimde hazırlanması.'],
            ]
          : [
              [
                'Product Development',
                'Product development aligned with each brand’s collection and technical requirements.',
              ],
              ['Flat Knitting', 'Flat-knit production with a range of yarns, gauges and stitch structures.'],
              ['Garment Assembly', 'Linking, sewing and garment construction processes.'],
              [
                'Pressing & Finishing',
                'Pressing and finishing operations that give each garment its final form.',
              ],
              ['Quality Control', 'Careful inspection of measurements, appearance and workmanship.'],
              ['Packing', 'Approved garments prepared for shipment.'],
            ];

  return (
    <>
      <Navbar locale={params.locale} dict={{ nav: dict.nav }} />
      <main>
        <PageHero
          title={t.heroTitle}
          highlight={t.heroHighlight}
          subtitle={workshop[params.locale].cards[2][1]}
          breadcrumbs={[
            { label: dict.common.home, href: `/${params.locale}` },
            { label: dict.common.technology, href: `/${params.locale}/technology` },
            { label: t.breadcrumb },
          ]}
        />

        <section className="section-padding">
          <div className="container-xl">
            <RevealOnScroll>
              <ProductionSteps locale={params.locale} stages={productionStages} />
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

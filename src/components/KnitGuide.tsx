import StitchCompare from './StitchCompare';
import Image from 'next/image';
import Link from 'next/link';
import type { Locale } from '@/i18n/config';

const guide = {
  tr: [
    'Desen rehberi', 'Triko desenleri', 'Fotoğraflar farklı örgü tekniklerini gösteren dış kaynaklı örneklerdir. Akar Örme üretimi numuneler değildir.', 'Desen ve numune için iletişime geçin',
    'Saç örgü', 'İlmek grupları çaprazlanarak kabartılı burgular oluşturur. Kazak önlerinde tek bir burgu veya yan yana örgü şeritleri kullanılabilir.',
    'Ajur', 'İlmek aktarımıyla açılan küçük boşluklar baklava, yaprak veya çizgi motifleri oluşturur. Yazlık bluzlarda ve hırka kollarında hafif bir görünüm verir.',
    'Jakar', 'Farklı renkler aynı sırada örülerek tekrarlayan motifler oluşturur. Geometrik desenler, bordürler ve marka motifleri için uygundur.',
    'Selanik', 'Askıya alınan ilmekler belirgin, dolgun fitiller oluşturur. Özellikle hacimli kazaklarda ve kalın hırkalarda öne çıkar.',
    'Pirinç örgü', 'Düz ve ters ilmekler her sırada yer değiştirir. Tek renkli süveter ve hırkalara ince taneli bir doku kazandırır.',
    'İntarsiya', 'Her renk alanı ayrı bir iplikle örülür. Kazak gövdesinde büyük bir figür veya geniş, asimetrik renk blokları oluşturmak için kullanılır.',
  ],
  en: [
    'Stitch guide', 'Knitwear patterns', 'These reference photos show knitting techniques and are sourced externally. They are not Akar Örme samples.', 'Discuss a pattern or sample',
    'Cable', 'Crossed groups of stitches form raised twists. Place a single cable down the front of a sweater or repeat it across a panel.',
    'Pointelle', 'Transferred stitches create small eyelets arranged in diamonds, leaves or stripes for summer tops and cardigan sleeves.',
    'Jacquard', 'Multiple colours in a row form repeating motifs, from geometric borders to brand signatures.',
    'English rib', 'Tuck stitches build deep, rounded ribs that add volume to chunky sweaters and cardigans.',
    'Seed stitch', 'Alternating knit and purl stitches change position each row, giving plain vests a finely pebbled surface.',
    'Intarsia', 'Separate yarns for each colour area create large graphics or asymmetric colour blocks on sweater panels.',
  ],
  ar: [
    'دليل الغرز', 'نقوش التريكو', 'الصور مرجعية من مصادر خارجية ولا تعرض عينات من إنتاجنا.', 'تواصل معنا بشأن نقشة أو عينة',
    'الضفائر', 'تتقاطع مجموعات الغرز لتشكّل ضفائر بارزة على واجهة الكنزة.',
    'الأجور', 'تكوّن الغرز المنقولة فتحات على شكل أوراق أو معينات للبلوزات الصيفية.',
    'الجاكار', 'تتكرر الزخارف الهندسية أو شعارات العلامة باستخدام ألوان متعددة في الصف نفسه.',
    'الضلع الإنجليزي', 'تمنح الغرز المعلقة الكنزات السميكة أضلاعاً بارزة وممتلئة.',
    'غرزة الأرز', 'تتبادل الغرز الأمامية والخلفية مواضعها في كل صف لتشكّل ملمساً حبيبياً.',
    'الإنتارسيا', 'لكل مساحة لونية خيط مستقل يسمح بتكوين رسومات كبيرة وكتل لونية غير متناظرة.',
  ],
  zh: [
    '针法指南', '针织花型', '照片来自外部资料，仅供参考，并非本厂样品。', '咨询花型与打样',
    '绞花', '多组线圈交叉，形成凸起的麻花纹，可用于毛衣前片中央或连续排列。',
    '镂空花', '通过移圈形成菱形、叶形或条纹状小孔，适合夏季上衣和开衫衣袖。',
    '提花', '在同一横列使用多种颜色，织出重复的几何纹样、边饰或品牌图案。',
    '双元宝针', '集圈形成饱满的纵向凸纹，为厚毛衣和开衫增加立体感。',
    '桂花针', '正反针逐行交替，给纯色背心带来细密的颗粒质感。',
    '嵌花', '每个色块采用独立纱线，适合在毛衣前片织出大幅图案或不对称拼色。',
  ],
};

const extra = {
  tr: [
    'Fitilli örgü', 'Düz ve ters ilmek sütunları dikey fitiller oluşturur. 1×1 ve 2×2 lastik örgüler yaka, manşet ve vücuda oturan modellerde kullanılır.',
    'Petek örgü', 'Birbirine bağlanan kabartılı çizgiler küçük petekler oluşturur. Tek renk kazaklarda ışık ve gölgeyle derinlik yaratır.',
    'Zigzag desen', 'Eğik çizgilerin yön değiştirmesiyle oluşur. Fotoğrafta ince zikzaklar oluşturan balıksırtı örgü görülüyor.',
    'Çelik örgü', 'Milano ailesindeki çelikli örgüler, formunu koruması istenen triko ceket, etek ve hırkalarda tercih edilir.',
    'Tam Milano', 'Bir sıra iki yatakta örüldükten sonra ön ve arka yatakta ayrı ayrı birer sıra örülür. İki yüzü dengeli, tok bir yapı oluşur.',
    'Yarım Milano', 'İki yatakta örülen sırayı tek yatakta örülen bir sıra izler. Ön ve arka yüzler farklı görünür. Tek çelik olarak da bilinir.',
    'Fotoğraf kaynakları ve lisanslar', 'Fotoğraflar karta sığacak şekilde kırpılarak gösterilir.',
  ],
  en: [
    'Rib knit', 'Alternating knit and purl columns form vertical ridges. Both 1×1 and 2×2 ribs are used for cuffs, collars and fitted tops.',
    'Honeycomb', 'Raised lines meet to form small cells, adding depth to solid-colour sweaters.',
    'Zigzag pattern', 'Diagonal lines reverse direction to form zigzags. The photograph shows the fine zigzags of herringbone stitch.',
    'Milano rib family', 'These firm knits help tailored jackets, skirts and cardigans hold their shape.',
    'Full Milano', 'One course on both beds is followed by one on the front and one on the back. This creates a balanced, firm fabric.',
    'Half Milano', 'One course on both beds alternates with a course on one bed only. The two faces have different appearances.',
    'Photo credits and licences', 'Photos are displayed cropped to fit each card.',
  ],
  ar: [
    'التريكو المضلع', 'تشكّل الغرز الأمامية والخلفية أعمدة طولية مرنة للأساور والياقات.',
    'خلية النحل', 'تلتقي الخطوط البارزة لتشكّل خلايا صغيرة تضيف عمقاً للكنزات أحادية اللون.',
    'النقش المتعرج', 'يتغير اتجاه الخطوط المائلة لتشكّل تعرجات. تعرض الصورة غرزة عظم السمكة.',
    'عائلة غرز ميلانو', 'تساعد هذه البنية المتماسكة السترات والتنانير على الاحتفاظ بشكلها.',
    'ميلانو كامل', 'بعد صف على السريرين يُحاك صف على السرير الأمامي وآخر على الخلفي فيتوازن الوجهان.',
    'نصف ميلانو', 'يتناوب صف على السريرين مع صف على سرير واحد فيختلف مظهر الوجهين.',
    'مصادر الصور والتراخيص', 'تُعرض الصور مقصوصة لتناسب البطاقات.',
  ],
  zh: [
    '罗纹', '由正反针纵行交替形成竖纹，常用于领口、袖口和修身上衣。',
    '蜂窝纹', '凸起的线条连接成蜂窝状，为纯色毛衣增加层次。',
    '锯齿纹', '斜线交替变向，形成连续折线。图中为细密的人字纹。',
    '米兰组织', '这种针织结构挺括保形，适合针织外套、裙装和开衫。',
    '全米兰', '双针床编织一横列后，前后针床分别各织一横列，形成两面均衡的织物。',
    '半米兰', '双针床编织一横列，再用单针床织一横列，正反面外观不同。',
    '照片来源及许可', '照片按卡片比例裁切显示。',
  ],
};

const photos = [
  ['Flatstickning.jpg', 'Hobbsansak', '4.0'],
  ['Petinet.jpg', 'Ryj', ''],
  ['Selburose-detail.jpg', 'Nils R. Barth', ''],
  ['Patentstickning.jpg', 'Hobbsansak', '4.0'],
  ['Mosstickning.jpg', 'Hobbsansak', '4.0'],
  ['Argyle-sock.jpg', 'Blahedo', '2.5'],
  ['Ribbstickning.jpg', 'Hobbsansak', '4.0'],
  ['Honeycomb_stitch_on_Aran_Sweater.jpg', 'Ww2censor', '4.0'],
  ['Herringbone_stitch_knitted.jpg', 'kpwerker', '2.0'],
];

export default function KnitGuide({ locale, compare=false }: {locale: Locale; compare?:boolean}) {
  const [label, title, note, contact, ...original] = guide[locale];
  const more = extra[locale];
  const sides = {tr:['Ön yüz','Arka yüz'],en:['Front','Back'],ar:['الوجه','الظهر'],zh:['正面','反面']}[locale];
  const items = [...original, ...more.slice(0,6)];
  return <section className="section-padding bg-brand-cream" aria-labelledby="knit-guide">
    <div className="container-xl">
      <p className="mb-3 text-sm font-medium uppercase tracking-widest text-brand-accent-dark">{label}</p>
      <h2 id="knit-guide" className="font-display text-4xl font-bold tracking-tight text-brand-dark md:text-5xl">{title}</h2>
      <p className="mt-4 text-sm text-brand-grey">{note}</p>
      {compare ? <StitchCompare locale={locale} options={[...photos.map(([file],i)=>({file,title:items[i*2],text:items[i*2+1]})), ...[8,10].map(i=>({file:(i===8?"full":"half")+"-milano-front.jpg",title:more[i],text:more[i+1]}))]} /> : <>
      <div className="my-10 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map(([file],i) => <article key={file}>
          <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-brand-sand">
            <Image src={`/images/stitches/${file}`} fill alt={items[i*2]}
              sizes="(min-width: 1280px) 400px, (min-width: 1024px) 32vw, (min-width: 640px) 48vw, 94vw"
              className="object-cover" style={i===5 ? {objectPosition:'center 26%',transform:'scale(2.15)',transformOrigin:'34% 26%'} : undefined} />
          </div>
          <h3 className="mt-4 font-display text-xl font-semibold text-brand-dark">{items[i*2]}</h3>
          <p className="mt-2 text-sm leading-relaxed text-brand-grey">{items[i*2+1]}</p>
        </article>)}
      </div>
      <div className="my-10 grid gap-7 rounded-xl bg-white p-5 text-brand-dark md:grid-cols-2 md:p-8">
        <div className="md:col-span-2">
          <h3 className="font-display text-2xl font-semibold">{more[6]}</h3>
          <p className="mt-2 text-sm leading-relaxed text-brand-grey">{more[7]}</p>
        </div>
        {[8,10].map(i=><div key={i}>
          <div className="mb-4 grid grid-cols-2 gap-2">
            {sides.map((side,j)=><figure key={side}>
              <div className="relative aspect-square overflow-hidden rounded-lg">
                <Image src={`/images/stitches/${i===8?'full':'half'}-milano-${j===0?'front':'back'}.jpg`}
                  alt={`${more[i]} — ${side}`} fill unoptimized className="object-cover" />
              </div>
              <figcaption className="mt-2 text-xs text-brand-grey">{side}</figcaption>
            </figure>)}
          </div>
          <h4 className="font-display text-xl font-semibold">{more[i]}</h4>
          <p className="mt-2 text-sm leading-relaxed text-brand-grey">{more[i+1]}</p>
        </div>)}
      </div>
      </>}
      <Link href={`/${locale}/contact`} className="font-semibold text-brand-dark underline underline-offset-4">{contact}</Link>
      <details className="mt-6 text-sm text-brand-grey">
        <summary className="cursor-pointer">{more[12]}</summary>
        <p className="my-3">{more[13]}</p>
        {photos.map(([file,author,version],i)=><p key={file} className="mb-2">
          <a className="underline" href={`https://commons.wikimedia.org/wiki/File:${file.replace('Flatstickning','Flätstickning')}`}>{items[i*2]} · {file.replace('Flatstickning','Flätstickning')}</a> · {author} · Wikimedia Commons · {version ?
            <a className="underline" href={`https://creativecommons.org/licenses/by-sa/${version}/`}>CC BY-SA {version}</a> : 'Public domain'}
        </p>)}
        <p>{more[8]} · {more[10]} — Fashionary International Ltd., <cite>Textilepedia: The Complete Fabric Guide</cite> (2023), 150–151 · <a className="underline" href="https://katalog.marmara.edu.tr/veriler/yordambt/cokluortam/5A/687762e92a21c.pdf#page=73">Damla Çarkçı, Marmara Üniversitesi, 52 (26–27)</a></p>
      </details>
    </div>
  </section>;
}

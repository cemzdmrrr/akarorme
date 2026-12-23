import Link from 'next/link';
import type { Locale } from '@/i18n/config';

const guide = {
  tr: [
    'Desen rehberi', 'Triko desenleri', 'Çizimler temsilidir. İplik, makine inceliği ve örgü sıklığı desenin görünümünü değiştirir.', 'Desen ve numune için iletişime geçin',
    'Saç örgü', 'İlmek grupları çaprazlanarak kabartılı burgular oluşturur. Kazak önlerinde tek bir burgu veya yan yana örgü şeritleri kullanılabilir.',
    'Ajur', 'İlmek aktarımıyla açılan küçük boşluklar baklava, yaprak veya çizgi motifleri oluşturur. Yazlık bluzlarda ve hırka kollarında hafif bir görünüm verir.',
    'Jakar', 'Farklı renkler aynı sırada örülerek tekrarlayan motifler oluşturur. Geometrik desenler, bordürler ve marka motifleri için uygundur.',
    'Selanik', 'Askıya alınan ilmekler belirgin, dolgun fitiller oluşturur. Özellikle hacimli kazaklarda ve kalın hırkalarda öne çıkar.',
    'Pirinç örgü', 'Düz ve ters ilmekler her sırada yer değiştirir. Tek renkli süveter ve hırkalara ince taneli bir doku kazandırır.',
    'İntarsiya', 'Her renk alanı ayrı bir iplikle örülür. Kazak gövdesinde büyük bir figür veya geniş, asimetrik renk blokları oluşturmak için kullanılır.',
  ],
  en: [
    'Stitch guide', 'Knitwear patterns', 'These illustrations show the pattern only. Yarn, machine gauge and stitch density affect the finished fabric.', 'Discuss a pattern or sample',
    'Cable', 'Crossed groups of stitches form raised twists. Place a single cable down the front of a sweater or repeat it across a panel.',
    'Pointelle', 'Transferred stitches create small eyelets arranged in diamonds, leaves or stripes for summer tops and cardigan sleeves.',
    'Jacquard', 'Multiple colours in a row form repeating motifs, from geometric borders to brand signatures.',
    'English rib', 'Tuck stitches build deep, rounded ribs that add volume to chunky sweaters and cardigans.',
    'Seed stitch', 'Alternating knit and purl stitches change position each row, giving plain vests a finely pebbled surface.',
    'Intarsia', 'Separate yarns for each colour area create large graphics or asymmetric colour blocks on sweater panels.',
  ],
  ar: [
    'دليل الغرز', 'نقوش التريكو', 'الرسوم توضيحية. يتغير المظهر بحسب الخيط وعيار الماكينة وكثافة الغرز.', 'تواصل معنا بشأن نقشة أو عينة',
    'الضفائر', 'تتقاطع مجموعات الغرز لتشكّل ضفائر بارزة على واجهة الكنزة.',
    'الأجور', 'تكوّن الغرز المنقولة فتحات على شكل أوراق أو معينات للبلوزات الصيفية.',
    'الجاكار', 'تتكرر الزخارف الهندسية أو شعارات العلامة باستخدام ألوان متعددة في الصف نفسه.',
    'الضلع الإنجليزي', 'تمنح الغرز المعلقة الكنزات السميكة أضلاعاً بارزة وممتلئة.',
    'غرزة الأرز', 'تتبادل الغرز الأمامية والخلفية مواضعها في كل صف لتشكّل ملمساً حبيبياً.',
    'الإنتارسيا', 'لكل مساحة لونية خيط مستقل يسمح بتكوين رسومات كبيرة وكتل لونية غير متناظرة.',
  ],
  zh: [
    '针法指南', '针织花型', '以下为示意图。纱线、机号和线圈密度都会影响成品效果。', '咨询花型与打样',
    '绞花', '多组线圈交叉，形成凸起的麻花纹，可用于毛衣前片中央或连续排列。',
    '镂空花', '通过移圈形成菱形、叶形或条纹状小孔，适合夏季上衣和开衫衣袖。',
    '提花', '在同一横列使用多种颜色，织出重复的几何纹样、边饰或品牌图案。',
    '双元宝针', '集圈形成饱满的纵向凸纹，为厚毛衣和开衫增加立体感。',
    '桂花针', '正反针逐行交替，给纯色背心带来细密的颗粒质感。',
    '嵌花', '每个色块采用独立纱线，适合在毛衣前片织出大幅图案或不对称拼色。',
  ],
};

function Swatch({ index }: { index: number }) {
  const id = 'knit-swatch-' + index;
  const [base, yarn] = [['#876853','#e4c8a5'],['#725b59','#edc8bb'],['#25384a','#e9dfc9'],['#42524c','#a4b7a7'],['#875138','#db9874'],['#d6bea3','#864334']][index];
  return (
    <svg viewBox="0 0 360 152" aria-hidden="true" className="w-full rounded-xl">
      <defs>
        <pattern id={id} width={index < 3 ? 72 : 18} height={index < 3 ? 72 : 18} patternUnits="userSpaceOnUse">
          <rect width="72" height="72" fill={base}/>
          {Array.from({ length: index < 3 ? 64 : 4 }, (_, n) => {
            const cols = index < 3 ? 8 : 2;
            const x = n % cols, y = Math.floor(n / cols);
            const d = Math.abs(x - 3.5) + Math.abs(y - 3.5);
            if (index === 1 && d === 3) return null;
            const colour = index === 2 && ![1, 3, 7].includes(d) ? '#526578' : yarn;
            const purl = index === 4 && (x+y)%2 === 0;
            return <path key={n} transform={`translate(${x*9} ${y*9})`}
              d={purl ? 'M1 5 Q4 1 8 5' : index === 3 ? 'M1 0 Q1 6 4 9 Q7 6 7 0' : 'M1 1 L4.5 8 L8 1'}
              fill="none" stroke={colour} strokeWidth={index === 3 ? 3.6 : 2.8} strokeLinecap="round"
              opacity={index === 3 && x%2 ? 0.25 : index === 0 ? 0.48 : 1}/>;
          })}
          {index === 0 && [0,36].map(y => <g key={y} transform={`translate(0 ${y})`}>
            {['M22 0 C22 15 50 21 50 36','M50 0 C50 15 22 21 22 36'].map(path =>
              <g key={path}>{[23,18,11,7].map((width,i)=><path key={width} d={path} fill="none" stroke={[base,yarn,'#b8906c',yarn][i]} strokeWidth={width}/>)}</g>)}
          </g>)}
        </pattern>
      </defs>
      {index===5 && <><rect width="360" height="152" fill="#f6e9d7"/><path fill="#324651" d="M0 0H190L65 152H0Z"/><circle cx="260" cy="76" r="66" fill={yarn}/></>}
      <rect width="360" height="152" fill={`url(#${id})`} opacity={index===5 ? 0.18 : 1}/>
    </svg>
  );
}

export default function KnitGuide({ locale }: {locale: Locale}) {
  const [label, title, note, contact, ...items] = guide[locale];
  return <section className="section-padding bg-brand-cream" aria-labelledby="knit-guide">
    <div className="container-xl">
      <p className="mb-3 text-sm font-medium uppercase tracking-widest text-brand-accent-dark">{label}</p>
      <h2 id="knit-guide" className="font-display text-4xl font-bold tracking-tight text-brand-dark md:text-5xl">{title}</h2>
      <p className="mt-4 text-sm text-brand-grey">{note}</p>
      <div className="my-10 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {[0,1,2,3,4,5].map(i => <article key={i}>
          <Swatch index={i}/>
          <h3 className="mt-4 font-display text-xl font-semibold text-brand-dark">{items[i*2]}</h3>
          <p className="mt-2 text-sm leading-relaxed text-brand-grey">{items[i*2+1]}</p>
        </article>)}
      </div>
      <Link href={`/${locale}/contact`} className="font-semibold text-brand-dark underline underline-offset-4">{contact}</Link>
    </div>
  </section>;
}

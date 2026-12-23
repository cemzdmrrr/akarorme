import type { KnitwearModel } from '@/types';

const names: Record<string, string[]> = {
  noira: ["Women's knitted camisole", 'بلوزة تريكو نسائية بحمالات', '女士针织吊带衫'],
  'urban-core-zip-tee': ["Men's zip polo knit T-shirt", 'تي شيرت تريكو رجالي بياقة بولو وسحاب', '男士拉链Polo领针织T恤'],
  liora: ["Women's cotton crew-neck knit", 'تريكو نسائي بياقة دائرية', '女士圆领针织衫'],
  velin: ["Women's cotton knit vest", 'سترة تريكو نسائية بلا أكمام', '女士针织背心'],
  'vera-soft': ['Classic cotton knit top', 'بلوزة تريكو كلاسيكية', '基础款针织上衣'],
  'core-line': ["Men's short-sleeve knit shirt", 'قميص تريكو رجالي قصير الأكمام', '男士短袖针织衬衫'],
  'rival-fore': ['Crew-neck knit T-shirt', 'تي شيرت تريكو بياقة دائرية', '圆领针织T恤'],
  leia: ["Women's open polo collar knit", 'تريكو نسائي بياقة بولو مفتوحة', '女士开领Polo针织衫'],
  mirel: ['V-neck knit T-shirt', 'تي شيرت تريكو بياقة على شكل V', 'V领针织T恤'],
  elora: ["Women's knit T-shirt", 'تي شيرت تريكو نسائي', '女士针织T恤'],
  'mono-flex-basic': ["Men's crew-neck knit T-shirt", 'تي شيرت تريكو رجالي بياقة دائرية', '男士圆领针织T恤'],
  'urban-line-tee': ['Polo collar knit T-shirt', 'تي شيرت تريكو بياقة بولو', 'Polo领针织T恤'],
};

export function modelCopy(model: KnitwearModel, locale: string) {
  const i = ['en', 'ar', 'zh'].indexOf(locale);
  const name = Object.prototype.hasOwnProperty.call(names, model.slug) ? names[model.slug][i] : undefined;
  if (!name || !/%100\s*pamuk/i.test(model.tagline)) return model;
  const tagline = name + [' · 100% cotton', ' · قطن ١٠٠٪', ' · 100%纯棉'][i];
  const description = [
    `${model.name} is a ${name.toLowerCase()} made with 100% cotton. Our Istanbul team develops samples for your label and handles knitting, finishing and packing. Send your size range, colours and quantities for a production quote.`,
    `هل ترغب في إضافة ${model.name} إلى مجموعة علامتك التجارية؟ يتولى فريقنا في إسطنبول إعداد العينات والحياكة والتشطيب والتعبئة. أرسل المقاسات والألوان والكميات المطلوبة للحصول على عرض سعر.`,
    `想将 ${model.name} 加入您的品牌系列？我们的伊斯坦布尔团队负责打样、针织、缝合、整烫和包装。请提供尺码范围、颜色和预计数量，以便我们为您提供生产报价。`,
  ][i];
  return { ...model, tagline, description };
}

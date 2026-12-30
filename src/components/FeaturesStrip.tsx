import React from 'react';
import { Award, ShieldCheck, BadgeCheck } from 'lucide-react';
import { Language } from '../types/institute';
import { KEY_BENEFITS } from '../data/instituteData';

interface FeaturesStripProps {
  lang: Language;
}

const BENEFIT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  trainer: Award,
  quality: ShieldCheck,
  certificate: BadgeCheck,
};

export const FeaturesStrip: React.FC<FeaturesStripProps> = ({ lang }) => {
  const isBn = lang === 'bn';

  return (
    <section
      id="about"
      aria-labelledby="why-us-heading"
      className="py-12 sm:py-16 md:py-20 bg-[#F8F7F4] border-b border-slate-200/80"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 md:gap-10 pb-7 sm:pb-9 border-b border-slate-200/90">
          <div className="max-w-xl">
            <div className="flex items-center gap-2.5 mb-2.5">
              <span className="h-[2px] w-6 bg-[#E59E24] shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#B45309]">
                {isBn ? 'আল-জাহিদ · কেন আমরাই সেরা' : 'AL-ZAHID · WHY US'}
              </span>
            </div>
            <h2
              id="why-us-heading"
              className="font-condensed text-2xl sm:text-3xl md:text-4xl font-bold text-[#0F243E] tracking-tight leading-tight"
            >
              {isBn ? 'কেন আমাদের বেছে নেবেন?' : 'Why choose Al-Zahid?'}
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md md:text-right">
            {isBn
              ? 'হাতেকলমে বাস্তব ওয়ার্কশপ প্রশিক্ষণ ও সরকারি সনদে আন্তর্জাতিক মানের দক্ষতা গড়ে তুলুন।'
              : 'Practical workshop training and BTEB-recognized certification built for real industrial careers.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 pt-7 sm:pt-9 divide-y md:divide-y-0 md:divide-x divide-slate-200/90">
          {KEY_BENEFITS.map((benefit, index) => {
            const Icon = BENEFIT_ICONS[benefit.id] ?? Award;
            return (
              <div
                key={benefit.id}
                className={`group flex flex-col ${
                  index > 0
                    ? 'pt-6 mt-6 md:pt-0 md:mt-0 md:pl-8 lg:pl-10'
                    : ''
                } ${index < KEY_BENEFITS.length - 1 ? 'md:pr-8 lg:pr-10' : ''}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-mono tracking-wider text-slate-400">
                    0{index + 1}
                  </span>
                  <Icon
                    className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#B45309] opacity-85 group-hover:opacity-100 transition-opacity"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#0F243E] mb-2 leading-snug">
                  {isBn ? benefit.titleBn : benefit.titleEn}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {isBn ? benefit.descBn : benefit.descEn}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};


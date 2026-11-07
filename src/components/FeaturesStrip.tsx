import React from 'react';
import { UserCheck, ShieldCheck, Award } from 'lucide-react';
import { Language } from '../types/institute';
import { KEY_BENEFITS } from '../data/instituteData';

interface FeaturesStripProps {
  lang: Language;
}

export const FeaturesStrip: React.FC<FeaturesStripProps> = ({ lang }) => {
  const isBn = lang === 'bn';

  const icons = [
    <UserCheck key="1" className="w-6 h-6 text-[#E59E24] shrink-0" />,
    <ShieldCheck key="2" className="w-6 h-6 text-[#E59E24] shrink-0" />,
    <Award key="3" className="w-6 h-6 text-[#E59E24] shrink-0" />,
  ];

  return (
    <section id="about" className="py-10 sm:py-20 bg-[#F4F3EE] border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="mb-6 sm:mb-12">
          <div className="flex items-center gap-2.5 mb-1.5 sm:mb-2">
            <span className="w-6 sm:w-8 h-0.5 bg-[#E59E24]" />
            <span className="text-[11px] sm:text-xs font-bold tracking-widest text-slate-600 uppercase">
              {isBn ? 'আমাদের বিশেষত্ব' : 'Our Key Specialties'}
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F243E] tracking-tight font-condensed">
            {isBn ? 'দক্ষ ট্রেইনার, কোয়ালিটি ও সরকারি সার্টিফিকেট' : 'Certified Excellence, Real Mastery.'}
          </h2>
          <p className="text-xs sm:text-base text-slate-600 mt-1.5 sm:mt-2 max-w-2xl leading-relaxed">
            {isBn
              ? 'আন্তর্জাতিক মানের বাস্তব প্রশিক্ষণ ও সরকারি সনদ সহকারে আপনার কারিগরি ক্যারিয়ার গড়ে তুলুন।'
              : 'Super Duplex Welder mentorship, 100% quality standards, and official BTEB government recognized certification.'}
          </p>
        </div>

        {/* 3 Pillars Grid - Streamlined for mobile */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-8">
          {KEY_BENEFITS.map((benefit, index) => (
            <div
              key={benefit.id}
              className="bg-white p-4 sm:p-7 rounded-xl sm:rounded border border-neutral-200/90 hover:border-slate-400 transition-all shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-start sm:block gap-3.5">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded bg-[#0F243E]/5 flex items-center justify-center shrink-0 mb-0 sm:mb-5">
                  {icons[index]}
                </div>
                <div>
                  <h3 className="text-sm sm:text-lg font-bold text-slate-900 mb-1 sm:mb-2">
                    {isBn ? benefit.titleBn : benefit.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {isBn ? benefit.descBn : benefit.descEn}
                  </p>
                </div>
              </div>

              <div className="mt-3 sm:mt-6 pt-2.5 sm:pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs text-slate-500">
                <span>{isBn ? 'মানসম্মত পাঠ্যক্রম' : 'Verified Standard'}</span>
                <span className="font-mono text-[#0F243E] font-semibold">0{index + 1} / 03</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

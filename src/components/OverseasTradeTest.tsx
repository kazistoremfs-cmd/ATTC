import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Language } from '../types/institute';

interface OverseasTradeTestProps {
  lang: Language;
  onPrepareClick: () => void;
}

export const OverseasTradeTest: React.FC<OverseasTradeTestProps> = ({ lang, onPrepareClick }) => {
  const isBn = lang === 'bn';

  const steps = [
    {
      num: '01',
      titleEn: 'Hand & Tool Technique',
      titleBn: 'টুলস ও হ্যান্ড টেকনিক',
      descEn: 'Daily booth practice in pipe beveling, plate cutting, and arc control.',
      descBn: 'পাইপ বেভেলিং, কাটিং ও আর্কের নিখুঁত নিয়ন্ত্রণ অনুশীলন।'
    },
    {
      num: '02',
      titleEn: 'Drawing Reading',
      titleBn: 'ড্রয়িং ও সিম্বল রিডিং',
      descEn: 'Isometric blueprints, schematics, and AWS / ASME welding symbols.',
      descBn: 'আইসোমেট্রিক ড্রয়িং পড়ে নিজে স্পুল তৈরির দক্ষতা।'
    },
    {
      num: '03',
      titleEn: 'Mock Trade Test',
      titleBn: 'ট্রেড টেস্ট সিমুলেশন',
      descEn: 'Timed client-test rehearsals matching Gulf and Singapore delegations.',
      descBn: 'নির্ধারিত সময়ের মধ্যে বিদেশি ডেলিগেশন টেস্টের মহড়া।'
    },
    {
      num: '04',
      titleEn: 'X-Ray Quality Audit',
      titleBn: 'এক্স-রে কোয়ালিটি চেক',
      descEn: 'Root penetration inspection to ensure zero-defect test results.',
      descBn: 'রুট পেনিট্রেশন ও ফিনিশিং যাচাই করে এক্স-রে টেস্ট নিশ্চিত।'
    }
  ];

  const destinations = isBn
    ? ['সৌদি আরব', 'কাতার', 'ইউএই', 'সিঙ্গাপুর', 'কুয়েত', 'ওমান']
    : ['Saudi Arabia', 'Qatar', 'UAE', 'Singapore', 'Kuwait', 'Oman'];

  return (
    <section id="overseas" className="py-12 sm:py-20 bg-white border-b border-slate-200/80 overflow-hidden w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F243E] tracking-tight font-condensed">
              {isBn ? 'বিদেশি ট্রেড টেস্ট প্রস্তুতি' : 'Overseas Trade Test Preparation'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {isBn
                ? 'আন্তর্জাতিক মানের ৪ ধাপের প্রস্তুতি।'
                : 'A four-step pathway to pass international client tests.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onPrepareClick}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0F243E] hover:text-[#B45309] transition-colors self-start sm:self-end cursor-pointer"
          >
            <span>{isBn ? 'তথ্য জানুন' : 'Learn more'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
          {steps.map((step) => (
            <div key={step.num} className="border-t border-slate-200 pt-4">
              <span className="font-mono text-xs text-[#E59E24] font-semibold block mb-2">
                {step.num}
              </span>
              <h3 className="text-sm sm:text-base font-bold text-[#0F243E] mb-1 leading-snug">
                {isBn ? step.titleBn : step.titleEn}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {isBn ? step.descBn : step.descEn}
              </p>
            </div>
          ))}
        </div>

        {/* Quiet Destination Line */}
        <p className="mt-8 sm:mt-10 pt-5 border-t border-slate-100 text-xs text-slate-500">
          <span className="text-slate-400 mr-2">
            {isBn ? 'চাকরির ক্ষেত্র:' : 'Key markets:'}
          </span>
          <span className="text-slate-700 font-medium">
            {destinations.join(' · ')}
          </span>
        </p>
      </div>
    </section>
  );
};

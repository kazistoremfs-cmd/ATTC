import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Check,
  ArrowRight,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Language, FeePackage } from '../types/institute';
import { FEE_PACKAGES, INSTITUTE_INFO } from '../data/instituteData';

interface CourseFeePromoModalProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  onSelectPackage: (pkg: FeePackage) => void;
  onEnquireClick: () => void;
}

export const CourseFeePromoModal: React.FC<CourseFeePromoModalProps> = ({
  lang,
  isOpen,
  onClose,
  onSelectPackage,
  onEnquireClick,
}) => {
  const isBn = lang === 'bn';
  const [activeIndex, setActiveIndex] = useState(1);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const scrollToIndex = (index: number) => {
    if (!carouselRef.current) return;
    const items = carouselRef.current.children;
    const target = items[index] as HTMLElement;
    if (target) {
      const container = carouselRef.current;
      const targetScrollLeft = target.offsetLeft - (container.clientWidth - target.offsetWidth) / 2;
      container.scrollTo({ left: Math.max(0, targetScrollLeft), behavior: 'smooth' });
      setActiveIndex(index);
    }
  };

  const handleScroll = (direction: 'left' | 'right') => {
    const nextIdx =
      direction === 'left'
        ? Math.max(0, activeIndex - 1)
        : Math.min(FEE_PACKAGES.length - 1, activeIndex + 1);
    scrollToIndex(nextIdx);
  };

  const handleWhatsApp = (pkg: FeePackage) => {
    const text = isBn
      ? `আসসালামু আলাইকুম। আমি আল-জাহিদ সেন্টারের "${pkg.titleBn}" (ফি: ${pkg.feeDisplayBn}) প্যাকেজটিতে ভর্তি হতে আগ্রহী।`
      : `Hello, I would like to enquire about the "${pkg.titleEn}" (${pkg.feeDisplayEn}) package.`;
    window.open(`https://wa.me/${INSTITUTE_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-slate-200 max-w-3xl w-full relative my-auto overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimal Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#0F243E] font-condensed">
              {isBn ? 'কোর্স ফি ও প্যাকেজ' : 'Course Fees & Packages'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn ? 'নতুন ব্যাচে ভর্তি চলছে · সহজ কিস্তি সুবিধা' : 'Admissions open · Installments available'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-1 text-slate-400 hover:text-[#0F243E] hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 bg-[#F8F7F4]">
          {/* Mobile Carousel Controls */}
          <div className="flex sm:hidden items-center justify-between mb-3 text-xs text-slate-500">
            <span className="font-mono">
              0{activeIndex + 1} / 0{FEE_PACKAGES.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleScroll('left')}
                disabled={activeIndex === 0}
                className="p-1.5 rounded border border-slate-200 bg-white text-slate-700 disabled:opacity-30 cursor-pointer"
                aria-label="Previous"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll('right')}
                disabled={activeIndex === FEE_PACKAGES.length - 1}
                className="p-1.5 rounded border border-slate-200 bg-white text-slate-700 disabled:opacity-30 cursor-pointer"
                aria-label="Next"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 3 Minimal Cards */}
          <div
            ref={carouselRef}
            className="flex sm:grid sm:grid-cols-3 items-stretch gap-3 sm:gap-4 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-smooth pb-1 sm:pb-0 no-scrollbar"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {FEE_PACKAGES.map((pkg, idx) => {
              const isFeatured = pkg.isPopular;

              return (
                <div
                  key={pkg.id}
                  onClick={() => scrollToIndex(idx)}
                  className={`w-[78vw] max-w-[260px] sm:w-auto sm:max-w-none shrink-0 snap-center rounded-lg p-4 sm:p-5 flex flex-col justify-between border ${
                    isFeatured
                      ? 'bg-[#0F243E] text-white border-[#0F243E]'
                      : 'bg-white text-slate-900 border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-2">
                      <span className={isFeatured ? 'text-[#E59E24]' : 'text-slate-500'}>
                        {isBn ? pkg.processBn : pkg.processEn}
                      </span>
                      {isFeatured && (
                        <span className="text-amber-200 font-medium">
                          {isBn ? 'জনপ্রিয়' : 'Popular'}
                        </span>
                      )}
                    </div>

                    <h4 className="text-base sm:text-lg font-bold font-condensed leading-snug">
                      {isBn ? pkg.titleBn : pkg.titleEn}
                    </h4>

                    <div className={`flex items-baseline justify-between gap-2 mt-3 pb-3 border-b ${
                      isFeatured ? 'border-white/15' : 'border-slate-100'
                    }`}>
                      <span className={`text-2xl font-bold font-condensed ${
                        isFeatured ? 'text-[#E59E24]' : 'text-[#0F243E]'
                      }`}>
                        {isBn ? pkg.feeDisplayBn : pkg.feeDisplayEn}
                      </span>
                      <span className={`text-[11px] ${isFeatured ? 'text-slate-300' : 'text-slate-500'}`}>
                        {isBn ? pkg.durationBn : pkg.durationEn}
                      </span>
                    </div>

                    <ul className="space-y-1.5 mt-3 text-[11px]">
                      {(isBn ? pkg.featuresBn : pkg.featuresEn).slice(0, 3).map((f, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-1.5 leading-snug">
                          <Check className={`w-3 h-3 shrink-0 mt-0.5 ${isFeatured ? 'text-[#E59E24]' : 'text-slate-400'}`} />
                          <span className={isFeatured ? 'text-slate-200' : 'text-slate-600'}>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 pt-3 border-t border-current/10 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPackage(pkg);
                        onClose();
                        onEnquireClick();
                      }}
                      className={`flex-1 py-2 px-2.5 text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                        isFeatured
                          ? 'bg-[#E59E24] hover:bg-[#d6911c] text-slate-950'
                          : 'bg-[#0F243E] hover:bg-[#163459] text-white'
                      }`}
                    >
                      <span>{isBn ? 'ভর্তি' : 'Enroll'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWhatsApp(pkg);
                      }}
                      className={`p-2 rounded-md border transition-colors cursor-pointer ${
                        isFeatured
                          ? 'border-white/20 text-slate-200 hover:bg-white/10'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                      aria-label="WhatsApp"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiet Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-100 flex items-center justify-between gap-3 text-xs text-slate-500">
          <a href={`tel:${INSTITUTE_INFO.phoneCall}`} className="font-mono text-slate-700 hover:text-[#0F243E]">
            {INSTITUTE_INFO.phoneDisplay}
          </a>
          <button
            type="button"
            onClick={onClose}
            className="font-medium text-slate-600 hover:text-[#0F243E] cursor-pointer"
          >
            {isBn ? 'ওয়েবসাইট দেখুন' : 'Dismiss'}
          </button>
        </div>
      </div>
    </div>
  );
};

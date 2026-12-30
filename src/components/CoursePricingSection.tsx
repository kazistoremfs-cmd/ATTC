import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  ArrowRight,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { Language, FeePackage } from '../types/institute';
import { FEE_PACKAGES, INSTITUTE_INFO } from '../data/instituteData';

interface CoursePricingSectionProps {
  lang: Language;
  onSelectPackage: (pkg: FeePackage) => void;
  onEnquireClick: () => void;
}

export const CoursePricingSection: React.FC<CoursePricingSectionProps> = ({
  lang,
  onSelectPackage,
  onEnquireClick,
}) => {
  const isBn = lang === 'bn';
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isCarouselDismissed, setIsCarouselDismissed] = useState(false);

  const updateScrollButtons = () => {
    if (!carouselRef.current) return;
    const { scrollLeft, clientWidth } = carouselRef.current;
    const items = carouselRef.current.children;
    if (items.length > 0) {
      const center = scrollLeft + clientWidth / 2;
      let minDiff = Infinity;
      let closestIdx = 0;
      for (let i = 0; i < items.length; i++) {
        const el = items[i] as HTMLElement;
        const elCenter = el.offsetLeft + el.offsetWidth / 2;
        const diff = Math.abs(center - elCenter);
        if (diff < minDiff) {
          minDiff = diff;
          closestIdx = i;
        }
      }
      setActiveIndex(closestIdx);
    }
  };

  useEffect(() => {
    const node = carouselRef.current;
    if (!node) return;
    node.addEventListener('scroll', updateScrollButtons, { passive: true });
    updateScrollButtons();
    return () => node.removeEventListener('scroll', updateScrollButtons);
  }, []);

  const scrollToIndex = (index: number) => {
    if (!carouselRef.current) return;
    const items = carouselRef.current.children;
    const target = items[index] as HTMLElement;
    if (target) {
      const container = carouselRef.current;
      const targetScrollLeft = target.offsetLeft - (container.clientWidth - target.offsetWidth) / 2;
      container.scrollTo({
        left: Math.max(0, targetScrollLeft),
        behavior: 'smooth'
      });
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

  const handleWhatsAppForPackage = (pkg: FeePackage) => {
    const text = isBn
      ? `আসসালামু আলাইকুম। আমি আল-জাহিদ সেন্টারের "${pkg.titleBn}" (ফি: ${pkg.feeDisplayBn}) প্যাকেজটিতে ভর্তি হতে আগ্রহী। পরবর্তী ব্যাচের সময়সূচী জানাবেন।`
      : `Hello, I am interested in the "${pkg.titleEn}" (${pkg.feeDisplayEn}) package at Al-Zahid Technical Training Center.`;
    window.open(`https://wa.me/${INSTITUTE_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <section id="fees" className="py-12 sm:py-20 bg-white border-b border-slate-200/80 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Clean Header + Minimal Controls */}
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F243E] tracking-tight font-condensed">
              {isBn ? 'কোর্স ফি ও প্যাকেজ' : 'Course Fees & Packages'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {isBn ? 'নির্দিষ্ট ফি ও সহজ কিস্তি সুবিধা।' : 'Transparent fixed fees with installment options.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isCarouselDismissed && (
              <>
                <button
                  type="button"
                  onClick={() => handleScroll('left')}
                  disabled={activeIndex === 0}
                  className="md:hidden p-1.5 rounded-md border border-slate-200 text-slate-700 disabled:opacity-30 cursor-pointer"
                  aria-label="Previous Package"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleScroll('right')}
                  disabled={activeIndex === FEE_PACKAGES.length - 1}
                  className="md:hidden p-1.5 rounded-md border border-slate-200 text-slate-700 disabled:opacity-30 cursor-pointer"
                  aria-label="Next Package"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setIsCarouselDismissed(!isCarouselDismissed)}
              className="p-1.5 rounded-md border border-slate-200 text-slate-400 hover:text-[#0F243E] hover:border-slate-300 transition-colors cursor-pointer"
              title={isCarouselDismissed ? (isBn ? 'প্যাকেজসমূহ দেখুন' : 'Show packages') : (isBn ? 'বন্ধ করুন' : 'Dismiss')}
              aria-label="Toggle fee packages"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isCarouselDismissed ? (
          <div className="py-8 text-center border border-dashed border-slate-200 rounded-lg">
            <p className="text-xs text-slate-500 mb-3">
              {isBn ? 'কোর্স ফি প্যাকেজসমূহ হাইড করা হয়েছে।' : 'Fee packages are hidden.'}
            </p>
            <button
              type="button"
              onClick={() => setIsCarouselDismissed(false)}
              className="text-xs font-semibold text-[#0F243E] underline underline-offset-4 cursor-pointer"
            >
              {isBn ? 'পুনরায় দেখুন' : 'Show again'}
            </button>
          </div>
        ) : (
          <div
            ref={carouselRef}
            className="flex md:grid md:grid-cols-3 items-stretch gap-4 sm:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory scroll-smooth pb-2 md:pb-0 no-scrollbar"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {FEE_PACKAGES.map((pkg, idx) => {
              const isFeatured = pkg.isPopular;

              return (
                <div
                  key={pkg.id}
                  onClick={() => scrollToIndex(idx)}
                  className={`w-[82vw] max-w-[290px] md:w-auto md:max-w-none shrink-0 snap-center rounded-lg flex flex-col justify-between p-5 sm:p-6 transition-colors border ${
                    isFeatured
                      ? 'bg-[#0F243E] text-white border-[#0F243E]'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    {/* Quiet top line */}
                    <div className="flex items-center justify-between gap-2 text-[11px] mb-3">
                      <span className={isFeatured ? 'text-[#E59E24] font-medium' : 'text-slate-500 font-medium'}>
                        {isBn ? pkg.processBn : pkg.processEn}
                      </span>
                      {isFeatured && (
                        <span className="text-[11px] text-amber-200 font-medium">
                          {isBn ? 'জনপ্রিয়' : 'Popular'}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg sm:text-xl font-bold font-condensed tracking-tight">
                      {isBn ? pkg.titleBn : pkg.titleEn}
                    </h3>

                    {/* Price & Duration */}
                    <div className={`flex items-baseline justify-between gap-2 mt-4 pb-4 border-b ${
                      isFeatured ? 'border-white/15' : 'border-slate-100'
                    }`}>
                      <span className={`text-2xl sm:text-3xl font-bold font-condensed tracking-tight ${
                        isFeatured ? 'text-[#E59E24]' : 'text-[#0F243E]'
                      }`}>
                        {isBn ? pkg.feeDisplayBn : pkg.feeDisplayEn}
                      </span>
                      <span className={`text-xs ${isFeatured ? 'text-slate-300' : 'text-slate-500'}`}>
                        {isBn ? pkg.durationBn : pkg.durationEn}
                      </span>
                    </div>

                    {/* Features */}
                    <ul className="space-y-2 mt-4 text-xs">
                      {(isBn ? pkg.featuresBn : pkg.featuresEn).slice(0, 4).map((feature, fIdx) => (
                        <li
                          key={fIdx}
                          className={`items-start gap-2 ${fIdx >= 3 ? 'hidden sm:flex' : 'flex'}`}
                        >
                          <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                            isFeatured ? 'text-[#E59E24]' : 'text-slate-400'
                          }`} />
                          <span className={`leading-snug ${isFeatured ? 'text-slate-200' : 'text-slate-600'}`}>
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 pt-4 flex items-center gap-2 border-t border-current/10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPackage(pkg);
                        onEnquireClick();
                      }}
                      className={`flex-1 py-2.5 px-3 text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                        isFeatured
                          ? 'bg-[#E59E24] hover:bg-[#d6911c] text-slate-950'
                          : 'bg-[#0F243E] hover:bg-[#163459] text-white'
                      }`}
                    >
                      <span>{isBn ? 'ভর্তি আবেদন' : 'Enroll'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWhatsAppForPackage(pkg);
                      }}
                      className={`py-2.5 px-3 text-xs font-medium rounded-md border transition-colors flex items-center justify-center cursor-pointer ${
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
        )}
      </div>
    </section>
  );
};

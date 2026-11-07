import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  ShieldCheck,
  Award,
  UserCheck,
  Zap,
  ArrowRight,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Sparkles,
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
  const [activeIndex, setActiveIndex] = useState(0); // Start at first card cleanly
  const [isCarouselDismissed, setIsCarouselDismissed] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = () => {
    if (!carouselRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
    setCanScrollLeft(scrollLeft > 15);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 15);

    // Calculate active slide based on horizontal centers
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

    return () => {
      node.removeEventListener('scroll', updateScrollButtons);
    };
  }, []);

  const scrollToIndex = (index: number) => {
    if (!carouselRef.current) return;
    const items = carouselRef.current.children;
    const target = items[index] as HTMLElement;
    if (target) {
      const container = carouselRef.current;
      // Scroll horizontal carousel container ONLY; NEVER scroll parent window
      const targetScrollLeft = target.offsetLeft - (container.clientWidth - target.offsetWidth) / 2;
      container.scrollTo({
        left: Math.max(0, targetScrollLeft),
        behavior: 'smooth'
      });
      setActiveIndex(index);
    }
  };

  const handleScroll = (direction: 'left' | 'right') => {
    const nextIdx = direction === 'left' ? Math.max(0, activeIndex - 1) : Math.min(FEE_PACKAGES.length - 1, activeIndex + 1);
    scrollToIndex(nextIdx);
  };

  const handleWhatsAppForPackage = (pkg: FeePackage) => {
    const text = isBn
      ? `আসসালামু আলাইকুম। আমি আল-জাহিদ সেন্টারের "${pkg.titleBn}" (ফি: ${pkg.feeDisplayBn}) প্যাকেজটিতে ভর্তি হতে আগ্রহী। পরবর্তী ব্যাচের সময়সূচী ও আসন সম্পর্কে জানাবেন।`
      : `Hello, I am interested in enrolling for the "${pkg.titleEn}" (${pkg.feeDisplayEn}) package at Al-Zahid Technical Training Center. Please share the upcoming batch schedule.`;

    const url = `https://wa.me/${INSTITUTE_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <section id="fees" className="py-10 sm:py-24 bg-white border-b border-slate-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-5 sm:mb-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 bg-amber-50 border border-amber-300 rounded text-[11px] sm:text-xs font-bold text-amber-900 uppercase tracking-wider mb-2 sm:mb-3">
            <Zap className="w-3.5 h-3.5 text-[#E59E24]" />
            <span>{isBn ? 'স্বচ্ছ ও নির্দিষ্ট ফি কাঠামো' : 'Transparent Fee Structure'}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#0F243E] tracking-tight font-condensed">
            {isBn ? 'আমাদের কোর্সসমূহ ও ফি' : 'Our Welding Courses & Tuition Fees'}
          </h2>

          <p className="text-xs sm:text-base text-slate-600 mt-1.5 sm:mt-3 leading-relaxed">
            {isBn
              ? 'আন্তর্জাতিক মানের বাস্তব প্রশিক্ষণ ও সরকারি সার্টিফিকেশন সহ সুলভ ও নির্দিষ্ট ফি প্যাকেজ। স্লাইডার টেনে প্যাকেজগুলো দেখুন।'
              : 'Affordable, industry-grade vocational programs certified by BTEB. Swipe or click arrows to explore each package.'}
          </p>
        </div>

        {/* Carousel Control Strip */}
        <div className="flex items-center justify-end gap-2 mb-3 pb-2 border-b border-slate-100">
          {/* Left / Right Carousel Arrow Buttons & Cross Button */}
          <div className="flex items-center gap-2">
            {!isCarouselDismissed && (
              <>
                <button
                  type="button"
                  onClick={() => handleScroll('left')}
                  disabled={activeIndex === 0}
                  className={`p-2 sm:px-3 sm:py-2 rounded-lg border flex items-center gap-1 text-xs font-bold transition-all shadow-xs ${
                    activeIndex > 0
                      ? 'border-slate-300 text-slate-800 bg-white hover:bg-slate-100 hover:border-slate-800 active:scale-95 cursor-pointer'
                      : 'border-slate-200 text-slate-300 bg-slate-50 cursor-not-allowed opacity-50'
                  }`}
                  aria-label="Previous Package"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">{isBn ? 'পূর্ববর্তী' : 'Prev'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleScroll('right')}
                  disabled={activeIndex === FEE_PACKAGES.length - 1}
                  className={`p-2 sm:px-3 sm:py-2 rounded-lg border flex items-center gap-1 text-xs font-bold transition-all shadow-xs ${
                    activeIndex < FEE_PACKAGES.length - 1
                      ? 'border-slate-300 text-slate-800 bg-white hover:bg-slate-100 hover:border-slate-800 active:scale-95 cursor-pointer'
                      : 'border-slate-200 text-slate-300 bg-slate-50 cursor-not-allowed opacity-50'
                  }`}
                  aria-label="Next Package"
                >
                  <span className="hidden sm:inline">{isBn ? 'পরবর্তী' : 'Next'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            {/* Cross (Close/Remove) Button */}
            <button
              type="button"
              onClick={() => setIsCarouselDismissed(!isCarouselDismissed)}
              className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer ml-1"
              title={isCarouselDismissed ? (isBn ? 'প্যাকেজসমূহ দেখুন' : 'Show packages') : (isBn ? 'ক্রস বাটনে ক্লিক করে রিমুভ করুন' : 'Click cross to remove')}
              aria-label="Remove fee packages"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isCarouselDismissed ? (
          <div className="py-8 px-4 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-center my-4">
            <p className="text-xs sm:text-sm text-slate-600 mb-3">
              {isBn ? 'কোর্স ফি প্যাকেজসমূহ রিমুভ / বন্ধ করা হয়েছে।' : 'Fee packages section has been removed.'}
            </p>
            <button
              type="button"
              onClick={() => setIsCarouselDismissed(false)}
              className="px-4 py-2 bg-[#0F243E] hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              {isBn ? 'প্যাকেজসমূহ পুনরায় দেখুন' : 'Show Packages Again'}
            </button>
          </div>
        ) : (
          /* 3 Course Fee Package Cards Carousel Slider */
          <div
            ref={carouselRef}
            className="flex items-stretch gap-3.5 sm:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth py-3 px-2 sm:px-0 no-scrollbar w-full max-w-full"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
          {FEE_PACKAGES.map((pkg, idx) => {
            const isFeatured = pkg.isPopular;
            const isActive = activeIndex === idx;

            return (
              <div
                key={pkg.id}
                onClick={() => scrollToIndex(idx)}
                className={`w-[80vw] max-w-[280px] sm:max-w-none sm:w-[350px] md:w-[380px] shrink-0 snap-center rounded-xl sm:rounded-2xl flex flex-col justify-between transition-all duration-200 relative cursor-pointer ${
                  isFeatured
                    ? 'bg-[#09182B] text-white border border-[#E59E24]/75 shadow-md'
                    : 'bg-white text-slate-900 border border-slate-200/90 hover:border-slate-300 shadow-xs'
                } ${
                  isActive
                    ? isFeatured
                      ? 'ring-2 ring-[#E59E24]/40 shadow-lg'
                      : 'ring-2 ring-slate-400/40 shadow-sm'
                    : 'opacity-95 hover:opacity-100'
                }`}
              >
                {/* Card Top & Body Zone */}
                <div className="p-3.5 sm:p-6">
                  {/* Top Status & Process Row */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-[#E59E24] truncate">
                      {isBn ? pkg.processBn : pkg.processEn}
                    </span>
                    {isFeatured ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-xs font-bold uppercase tracking-wide bg-[#E59E24] text-slate-950 shrink-0 shadow-xs">
                        <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        <span>{isBn ? (pkg.badgeBn ? pkg.badgeBn.split('·')[0].trim() : 'জনপ্রিয়') : 'Popular'}</span>
                      </span>
                    ) : (
                      <span className="text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded font-bold bg-slate-100 text-slate-600 shrink-0">
                        0{idx + 1}
                      </span>
                    )}
                  </div>

                  {/* Course Title */}
                  <h3 className="text-lg sm:text-2xl font-extrabold tracking-tight font-condensed mb-1">
                    {isBn ? pkg.titleBn : pkg.titleEn}
                  </h3>

                  {/* Subtitle */}
                  <p className={`text-[11px] sm:text-xs leading-snug mb-2.5 sm:mb-3.5 line-clamp-1 sm:line-clamp-none ${isFeatured ? 'text-slate-300' : 'text-slate-500'}`}>
                    {isBn ? pkg.subtitleBn : pkg.subtitleEn}
                  </p>

                  {/* Minimalist Price & Duration Block */}
                  <div className={`p-2.5 sm:p-4 rounded-lg sm:rounded-xl mb-3 sm:mb-4 border transition-colors ${
                    isFeatured
                      ? 'bg-white/5 border-white/10'
                      : 'bg-slate-50/90 border-slate-200/80'
                  }`}>
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider block text-slate-400">
                          {isBn ? 'কোর্স ফি' : 'Total Fee'}
                        </span>
                        <span className={`text-xl sm:text-3xl font-extrabold font-condensed tracking-tight ${
                          isFeatured ? 'text-[#E59E24]' : 'text-[#0F243E]'
                        }`}>
                          {isBn ? pkg.feeDisplayBn : pkg.feeDisplayEn}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider block text-slate-400">
                          {isBn ? 'মেয়াদ' : 'Duration'}
                        </span>
                        <span className={`text-xs sm:text-sm font-bold font-condensed ${
                          isFeatured ? 'text-white' : 'text-slate-800'
                        }`}>
                          {isBn ? pkg.durationBn : pkg.durationEn}
                        </span>
                      </div>
                    </div>

                    <div className={`text-[10px] sm:text-[11px] mt-1.5 sm:mt-2.5 pt-1.5 sm:pt-2 border-t flex items-center justify-between ${
                      isFeatured ? 'border-white/10 text-slate-300' : 'border-slate-200/70 text-slate-500'
                    }`}>
                      <span className="text-emerald-500 font-semibold">{isBn ? '✓ কিস্তি সুবিধা' : '✓ Installment'}</span>
                      <span className="font-mono opacity-80">{isBn ? 'BTEB সনদ' : 'Certified'}</span>
                    </div>
                  </div>

                  {/* Minimal Features List - Streamlined top 3 on mobile */}
                  <div className="space-y-1.5 sm:space-y-2">
                    <span className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider block ${
                      isFeatured ? 'text-slate-300' : 'text-slate-700'
                    }`}>
                      {isBn ? 'সুবিধাসমূহ:' : 'Key Highlights:'}
                    </span>

                    <ul className="space-y-1.5 sm:space-y-2 text-xs">
                      {(isBn ? pkg.featuresBn : pkg.featuresEn).map((feature, fIdx) => (
                        <li
                          key={fIdx}
                          className={`items-start gap-1.5 sm:gap-2 ${
                            fIdx >= 3 ? 'hidden sm:flex' : 'flex'
                          }`}
                        >
                          <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            isFeatured
                              ? 'bg-[#E59E24] text-slate-950'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                          <span className={`leading-tight sm:leading-relaxed text-[11px] sm:text-xs ${isFeatured ? 'text-slate-200' : 'text-slate-700'}`}>
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Card Action Buttons (Footer) */}
                <div className={`p-3 sm:p-5 pt-2 sm:pt-3 border-t ${
                  isFeatured ? 'border-white/10' : 'border-slate-100'
                }`}>
                  <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-col sm:gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPackage(pkg);
                        onEnquireClick();
                      }}
                      className={`w-full py-2 sm:py-3 px-2 font-bold uppercase tracking-wider text-[11px] sm:text-xs rounded-lg transition-all flex items-center justify-center gap-1 shadow-xs active:scale-[0.99] group ${
                        isFeatured
                          ? 'bg-[#E59E24] hover:bg-[#D97706] text-slate-950'
                          : 'bg-[#0F243E] hover:bg-slate-800 text-white'
                      }`}
                    >
                      <span>{isBn ? 'ভর্তি ফরম' : 'Admission'}</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWhatsAppForPackage(pkg);
                      }}
                      className={`w-full py-2 px-2 text-[11px] sm:text-xs font-semibold rounded-lg border transition-colors flex items-center justify-center gap-1 ${
                        isFeatured
                          ? 'border-white/20 text-slate-200 hover:text-white hover:bg-white/10'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <MessageSquare className="w-3 h-3 text-emerald-500" />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
        )}

        {/* ৩টি প্রধান বিশেষত্ব ব্যানার (Our 3 Key Specialties Highlight) */}
        <div className="bg-[#0F243E] text-white rounded-xl sm:rounded-2xl p-4 sm:p-12 border border-slate-700 shadow-xl mt-4 sm:mt-6">
          <div className="text-center max-w-2xl mx-auto mb-4 sm:mb-10">
            <span className="text-[10px] sm:text-xs font-mono font-bold text-[#E59E24] uppercase tracking-widest block mb-0.5 sm:mb-1">
              OUR CORE STRENGTHS
            </span>
            <h3 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight font-condensed">
              {isBn ? 'কেন আল-জাহিদ সেন্টার সেরা? আমাদের বিশেষত্ব' : 'Why Choose Al-Zahid? Our Unique Specialties'}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-8">
            
            {/* Specialty 1: Super Duplex Welder */}
            <div className="bg-white/5 border border-white/10 hover:border-[#E59E24]/50 p-3.5 sm:p-6 rounded-lg sm:rounded-xl transition-all space-y-2 sm:space-y-3">
              <div className="flex items-center gap-3 sm:block">
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg bg-[#E59E24]/20 border border-[#E59E24]/40 flex items-center justify-center text-[#E59E24] shrink-0 sm:mb-3">
                  <UserCheck className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <span className="text-[9px] sm:text-[11px] font-mono uppercase tracking-wider text-[#E59E24] font-bold block">
                    SPECIALTY #01
                  </span>
                  <h4 className="text-sm sm:text-lg font-bold text-white">
                    {isBn ? 'অভিজ্ঞ ট্রেইনার' : 'Master Industry Trainer'}
                  </h4>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
                {isBn
                  ? 'আমাদের প্রধান ট্রেইনার একজন দক্ষ সুপার ডুপ্লেক্স ওয়েল্ডার (Super Duplex Welder)। তিনি শিক্ষার্থীদের নিখুঁতভাবে প্রশিক্ষণ দেন।'
                  : 'Our trainer is a certified expert Super Duplex Welder with extensive real-world experience in high-spec international projects.'}
              </p>
            </div>

            {/* Specialty 2: 100% Quality-Focused */}
            <div className="bg-white/5 border border-white/10 hover:border-emerald-500/50 p-3.5 sm:p-6 rounded-lg sm:rounded-xl transition-all space-y-2 sm:space-y-3">
              <div className="flex items-center gap-3 sm:block">
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0 sm:mb-3">
                  <ShieldCheck className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <span className="text-[9px] sm:text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-bold block">
                    SPECIALTY #02
                  </span>
                  <h4 className="text-sm sm:text-lg font-bold text-white">
                    {isBn ? '১০০% মানসম্মত প্রশিক্ষণ' : '100% Quality Standards'}
                  </h4>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
                {isBn
                  ? 'কাজের গুণগত মান ও প্র্যাকটিসে শতভাগ কোয়ালিটি নিশ্চিত করা হয়। প্রতিটি জয়েন্ট এক্স-রে কোয়ালিটি নিশ্চিত করতে সার্বক্ষণিক তদারকি করা হয়।'
                  : 'Zero compromise on quality and workmanship. Trainees develop genuine radiographic-grade welding discipline.'}
              </p>
            </div>

            {/* Specialty 3: Govt Recognized Certificate */}
            <div className="bg-white/5 border border-white/10 hover:border-amber-400/50 p-3.5 sm:p-6 rounded-lg sm:rounded-xl transition-all space-y-2 sm:space-y-3">
              <div className="flex items-center gap-3 sm:block">
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0 sm:mb-3">
                  <Award className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <span className="text-[9px] sm:text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold block">
                    SPECIALTY #03
                  </span>
                  <h4 className="text-sm sm:text-lg font-bold text-white">
                    {isBn ? 'সরকারি স্বীকৃতিপ্রাপ্ত সার্টিফিকেট' : 'Govt. Recognized Certification'}
                  </h4>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
                {isBn
                  ? 'কোর্স শেষে বাংলাদেশ কারিগরি শিক্ষা বোর্ডের (BTEB কোড: ৬৪০৩৩) অধীনে সরকারি এবং ইনস্টিটিউট ভ্যালিড সার্টিফিকেট প্রদান করা হবে।'
                  : 'Upon course completion, trainees receive official BTEB (Code 64033) accreditation and validated certificates.'}
              </p>
            </div>

          </div>

          {/* Quick Contact Strip in Specialties Box */}
          <div className="mt-4 sm:mt-10 pt-3 sm:pt-6 border-t border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="text-slate-300 text-center sm:text-left text-[11px] sm:text-xs">
              <span>{isBn ? 'ভর্তি তথ্যে কল করুন:' : 'Helpline:'}</span>{' '}
              <a href={`tel:${INSTITUTE_INFO.phoneCall}`} className="text-[#E59E24] font-bold hover:underline">
                {INSTITUTE_INFO.phoneDisplay}
              </a>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={onEnquireClick}
                className="px-4 py-2 bg-[#E59E24] hover:bg-[#D97706] text-slate-950 font-bold rounded transition-colors"
              >
                {isBn ? 'অনলাইন ভর্তি আবেদন করুন' : 'Apply Online Now'}
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

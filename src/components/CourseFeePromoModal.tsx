import React, { useState, useRef } from 'react';
import {
  X,
  Sparkles,
  Check,
  ArrowRight,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Zap,
  Award,
  ShieldCheck,
  UserCheck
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
  const [activeIndex, setActiveIndex] = useState(1); // Default to popular double process
  const carouselRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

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
    const nextIdx = direction === 'left' ? Math.max(0, activeIndex - 1) : Math.min(FEE_PACKAGES.length - 1, activeIndex + 1);
    scrollToIndex(nextIdx);
  };

  const handleWhatsApp = (pkg: FeePackage) => {
    const text = isBn
      ? `আসসালামু আলাইকুম। আমি আল-জাহিদ সেন্টারের "${pkg.titleBn}" (ফি: ${pkg.feeDisplayBn}) অফারটিতে ভর্তি হতে আগ্রহী। আসন ও ব্যাচ সম্পর্কে জানতে চাই।`
      : `Hello, I would like to enquire about the "${pkg.titleEn}" (${pkg.feeDisplayEn}) package offer at Al-Zahid Technical Training Center.`;
    const url = `https://wa.me/${INSTITUTE_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-300 shadow-2xl max-w-4xl w-full relative my-auto overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar with Cross Button */}
        <div className="bg-[#0F243E] text-white p-4 sm:p-5 flex items-center justify-between gap-4 border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#E59E24] text-slate-950 flex items-center justify-center font-bold shrink-0">
              <Zap className="w-4 h-4 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#E59E24] font-bold">
                  {isBn ? 'নতুন ব্যাচে ভর্তি অফার' : 'Limited Time Admission Offer'}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <h3 className="text-base sm:text-xl font-extrabold tracking-tight font-condensed text-white">
                {isBn ? 'আমাদের কোর্সসমূহ ও নির্দিষ্ট ফি প্যাকেজ' : 'Our Course Packages & Fee Structure'}
              </h3>
            </div>
          </div>

          {/* Prominent Cross (✕) Button */}
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer shrink-0 border border-white/10 flex items-center gap-1.5 text-xs font-semibold"
            aria-label="Close offer modal"
            title={isBn ? 'ক্রস বাটনে ক্লিক করে বন্ধ করুন' : 'Click to close'}
          >
            <span className="hidden sm:inline text-[11px]">{isBn ? 'বন্ধ করুন' : 'Close'}</span>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: 3 Fee Cards Carousel */}
        <div className="p-4 sm:p-6 bg-slate-50">
          {/* Controls Bar */}
          <div className="flex items-center justify-between gap-3 mb-3 pb-2 border-b border-slate-200 text-xs">
            <span className="text-[11px] text-slate-500">
              {isBn
                ? 'আন্তর্জাতিক মানের বাস্তব প্রশিক্ষণ ও সরকারি সার্টিফিকেট সহ ৩টি প্রধান প্যাকেজ:'
                : 'Swipe or use arrows to view all 3 certified packages:'}
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleScroll('left')}
                disabled={activeIndex === 0}
                className={`p-1.5 rounded border text-xs font-bold transition-all ${
                  activeIndex > 0
                    ? 'border-slate-300 text-slate-800 bg-white hover:bg-slate-100 cursor-pointer'
                    : 'border-slate-200 text-slate-300 bg-slate-100 cursor-not-allowed opacity-50'
                }`}
                aria-label="Previous"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <span className="font-mono font-bold text-[#0F243E] px-1 text-[11px]">
                0{activeIndex + 1} / 0{FEE_PACKAGES.length}
              </span>

              <button
                type="button"
                onClick={() => handleScroll('right')}
                disabled={activeIndex === FEE_PACKAGES.length - 1}
                className={`p-1.5 rounded border text-xs font-bold transition-all ${
                  activeIndex < FEE_PACKAGES.length - 1
                    ? 'border-slate-300 text-slate-800 bg-white hover:bg-slate-100 cursor-pointer'
                    : 'border-slate-200 text-slate-300 bg-slate-100 cursor-not-allowed opacity-50'
                }`}
                aria-label="Next"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Cards Carousel Container */}
          <div
            ref={carouselRef}
            className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth py-2 px-1 no-scrollbar w-full max-w-full"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {FEE_PACKAGES.map((pkg, idx) => {
              const isFeatured = pkg.isPopular;
              const isActive = activeIndex === idx;

              return (
                <div
                  key={pkg.id}
                  onClick={() => scrollToIndex(idx)}
                  className={`w-[84vw] max-w-[290px] sm:max-w-none sm:w-[270px] md:w-[280px] shrink-0 snap-center rounded-xl flex flex-col justify-between transition-all duration-200 relative cursor-pointer border ${
                    isFeatured
                      ? 'bg-[#09182B] text-white border-[#E59E24] shadow-md'
                      : 'bg-white text-slate-900 border-slate-200 shadow-xs hover:border-slate-300'
                  } ${
                    isActive
                      ? isFeatured
                        ? 'ring-2 ring-[#E59E24]/50'
                        : 'ring-2 ring-slate-400/40'
                      : 'opacity-90 hover:opacity-100'
                  }`}
                >
                  <div className="p-4">
                    {/* Tag Row */}
                    <div className="flex items-center justify-between gap-1.5 mb-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#E59E24] truncate">
                        {isBn ? pkg.processBn : pkg.processEn}
                      </span>
                      {isFeatured ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[#E59E24] text-slate-950 shrink-0">
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>{isBn ? 'জনপ্রিয়' : 'Popular'}</span>
                        </span>
                      ) : (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded font-bold bg-slate-100 text-slate-600 shrink-0">
                          0{idx + 1}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h4 className="text-base sm:text-lg font-extrabold tracking-tight font-condensed mb-1">
                      {isBn ? pkg.titleBn : pkg.titleEn}
                    </h4>

                    {/* Price Block */}
                    <div className={`p-2.5 rounded-lg mb-3 border ${
                      isFeatured ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200/80'
                    }`}>
                      <div className="flex items-baseline justify-between gap-1">
                        <span className={`text-xl sm:text-2xl font-extrabold font-condensed tracking-tight ${
                          isFeatured ? 'text-[#E59E24]' : 'text-[#0F243E]'
                        }`}>
                          {isBn ? pkg.feeDisplayBn : pkg.feeDisplayEn}
                        </span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          isFeatured ? 'bg-white/10 text-white' : 'bg-white text-slate-700 border border-slate-200'
                        }`}>
                          {isBn ? pkg.durationBn : pkg.durationEn}
                        </span>
                      </div>
                      <div className="text-[10px] text-emerald-500 font-semibold mt-1">
                        {isBn ? '✓ সহজ কিস্তি সুবিধা' : '✓ Installments Available'}
                      </div>
                    </div>

                    {/* Features summary - minimal 3 items */}
                    <ul className="space-y-1 text-[11px] mb-2">
                      {(isBn ? pkg.featuresBn : pkg.featuresEn).slice(0, 3).map((f, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-1.5 leading-tight">
                          <Check className={`w-3 h-3 shrink-0 mt-0.5 ${isFeatured ? 'text-[#E59E24]' : 'text-emerald-600'}`} />
                          <span className={isFeatured ? 'text-slate-200' : 'text-slate-600'}>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Actions - compact grid on mobile */}
                  <div className={`p-2.5 sm:p-3 pt-2 border-t ${
                    isFeatured ? 'border-white/10' : 'border-slate-100'
                  }`}>
                    <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-col">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPackage(pkg);
                          onClose();
                          onEnquireClick();
                        }}
                        className={`w-full py-1.5 sm:py-2 px-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider rounded transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs ${
                          isFeatured
                            ? 'bg-[#E59E24] hover:bg-[#D97706] text-slate-950'
                            : 'bg-[#0F243E] hover:bg-slate-800 text-white'
                        }`}
                      >
                        <span>{isBn ? 'ভর্তি ফরম' : 'Book'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleWhatsApp(pkg);
                        }}
                        className={`w-full py-1.5 px-2 text-[11px] font-medium rounded border transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                          isFeatured
                            ? 'border-white/20 text-slate-200 hover:text-white hover:bg-white/10'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-100'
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

          {/* Core Specialties Micro Strip - hidden on small mobile or ultra-compact */}
          <div className="hidden sm:grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-200 text-[11px] text-slate-600">
            <div className="flex items-center gap-1.5 bg-white p-2 rounded border border-slate-200">
              <UserCheck className="w-3.5 h-3.5 text-[#E59E24] shrink-0" />
              <span><strong>{isBn ? 'ট্রেইনার:' : 'Trainer:'}</strong> {isBn ? 'সুপার ডুপ্লেক্স ওয়েল্ডার' : 'Super Duplex Welder'}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white p-2 rounded border border-slate-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span><strong>{isBn ? 'কোয়ালিটি:' : 'Quality:'}</strong> {isBn ? '১০০% বাস্তব প্র্যাকটিস' : '100% Quality Practice'}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white p-2 rounded border border-slate-200">
              <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span><strong>{isBn ? 'সার্টিফিকেট:' : 'Govt:'}</strong> {isBn ? 'কারিগরি শিক্ষা বোর্ড (BTEB)' : 'Govt. Recognized'}</span>
            </div>
          </div>
        </div>

        {/* Modal Footer with Dismiss Option */}
        <div className="bg-white p-3 sm:p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <span className="text-slate-500 text-center sm:text-left">
            {isBn
              ? 'উপরের ক্রস (✕) বাটনে ক্লিক করে বন্ধ করতে পারেন অথবা ভর্তি তথ্যে কল করুন:'
              : 'Click the cross (✕) button to close, or call our admissions helpline:'}{' '}
            <a href={`tel:${INSTITUTE_INFO.phoneCall}`} className="text-[#0F243E] font-bold hover:underline">
              {INSTITUTE_INFO.phoneDisplay}
            </a>
          </span>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isBn ? 'ক্রস করে ওয়েবসাইট দেখুন' : 'Close & View Website'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};

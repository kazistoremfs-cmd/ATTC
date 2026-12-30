import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Language } from '../types/institute';
import { INSTITUTE_INFO, STATS, COURSES } from '../data/instituteData';
import { CourseHeroAnimation } from './CourseHeroAnimation';

interface HeroSectionProps {
  lang: Language;
  onExploreCourses: () => void;
  onStartTraining: () => void;
}

const SLIDE_INTERVAL_MS = 5200;
const FADE_DURATION_MS = 450;

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  onExploreCourses,
  onStartTraining,
}) => {
  const isBn = lang === 'bn';
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const fadeTimeoutRef = useRef<number | undefined>(undefined);

  const clearFadeTimer = () => {
    if (fadeTimeoutRef.current !== undefined) {
      window.clearTimeout(fadeTimeoutRef.current);
      fadeTimeoutRef.current = undefined;
    }
  };

  const selectSlide = (nextIdx: number) => {
    if (nextIdx === activeIndex) return;
    clearFadeTimer();
    setIsVisible(false);
    fadeTimeoutRef.current = window.setTimeout(() => {
      setActiveIndex(nextIdx);
      setIsVisible(true);
      fadeTimeoutRef.current = undefined;
    }, 220);
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const slideTimer = window.setTimeout(() => {
      setIsVisible(false);
      clearFadeTimer();
      fadeTimeoutRef.current = window.setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % COURSES.length);
        setIsVisible(true);
        fadeTimeoutRef.current = undefined;
      }, FADE_DURATION_MS);
    }, SLIDE_INTERVAL_MS);

    return () => {
      window.clearTimeout(slideTimer);
      clearFadeTimer();
    };
  }, [activeIndex]);

  const activeCourse = COURSES[activeIndex] ?? COURSES[0];

  return (
    <section className="relative bg-[#071323] text-white overflow-hidden">
      {/* Sequential Course Animations Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div
          className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <CourseHeroAnimation
            courseId={activeCourse.id}
            category={activeCourse.category}
            variant="hero"
          />
        </div>
        {/* Balanced scrim: light on mobile so animations shine, directional on desktop for sharp text */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#071323]/62 via-[#071323]/32 to-[#071323]/68 sm:bg-gradient-to-r sm:from-[#071323]/90 sm:via-[#071323]/52 sm:to-[#071323]/14" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24 pb-10 sm:pb-20">
        <div className="max-w-2xl">
          {/* Quiet unboxed metadata line */}
          <p className="text-[11px] sm:text-xs text-slate-300 tracking-wide mb-4 sm:mb-5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[#E59E24] font-medium">
              {isBn ? 'ভর্তি চলছে' : 'Admissions Open'}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>BTEB {INSTITUTE_INFO.btebCode}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>EIIN {INSTITUTE_INFO.eiin}</span>
          </p>

          {/* Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.12] text-white mb-4 sm:mb-5 font-condensed">
            {isBn ? (
              <>
                দক্ষ কারিগরি প্রশিক্ষণে{' '}
                <span className="text-[#E59E24]">নিশ্চিত ক্যারিয়ার</span>
              </>
            ) : (
              <>
                Practical skills for a{' '}
                <span className="text-[#E59E24]">global career.</span>
              </>
            )}
          </h1>

          {/* Concise Subtitle */}
          <p className="text-sm sm:text-base text-slate-300/90 mb-7 sm:mb-9 leading-relaxed max-w-xl font-normal">
            {isBn
              ? 'সরকারি কারিগরি বোর্ড অনুমোদিত ওয়েল্ডিং ও ফ্যাব্রিকেশন প্রশিক্ষণ—সুপার ডুপ্লেক্স ওয়েল্ডার ট্রেইনারের তত্ত্বাবধানে।'
              : 'Hands-on BTEB-approved welding and fabrication training led by a certified Super Duplex Welder.'}
          </p>

          {/* Clean Action Row */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onStartTraining}
              className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-[#E59E24] hover:bg-[#d6911c] text-slate-950 font-semibold text-xs sm:text-sm rounded-md transition-colors cursor-pointer"
            >
              <span>{isBn ? 'ভর্তি আবেদন করুন' : 'Start Training'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onExploreCourses}
              className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 sm:py-3 text-slate-200 hover:text-white border border-white/20 hover:border-white/40 font-medium text-xs sm:text-sm rounded-md transition-colors cursor-pointer"
            >
              {isBn ? 'কোর্সসমূহ দেখুন' : 'View Courses'}
            </button>
          </div>
        </div>

        {/* Minimal active animation caption & thin step bars */}
        <div className="mt-8 sm:mt-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 text-[11px] sm:text-xs text-slate-300/90">
            <span className="font-mono text-[#E59E24] shrink-0">
              {String(activeIndex + 1).padStart(2, '0')}/{String(COURSES.length).padStart(2, '0')}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className={`truncate transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
              {isBn ? activeCourse.titleBn : activeCourse.titleEn}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0" role="tablist" aria-label={isBn ? 'কোর্স অ্যানিমেশন নির্বাচন' : 'Select course animation'}>
            {COURSES.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={isBn ? c.titleBn : c.titleEn}
                onClick={() => selectSlide(idx)}
                className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeIndex
                    ? 'w-5 bg-[#E59E24]'
                    : 'w-1.5 bg-white/25 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Minimal Metric Strip */}
      <div className="relative z-10 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 grid grid-cols-4 gap-3 sm:gap-8">
          {STATS.map((stat, i) => (
            <div key={i} className="min-w-0">
              <span className="text-lg sm:text-2xl font-bold text-white font-mono tabular-nums block">
                {stat.value}
              </span>
              <span className="text-[10px] sm:text-xs text-slate-400 block mt-0.5 truncate">
                {isBn ? stat.labelBn : stat.labelEn}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

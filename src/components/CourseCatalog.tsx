import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Course, Language } from '../types/institute';
import { COURSES } from '../data/instituteData';
import { CourseHeroAnimation } from './CourseHeroAnimation';

interface CourseCatalogProps {
  lang: Language;
  onSelectCourse: (course: Course) => void;
  onEnquireCourse: (course: Course) => void;
}

export const CourseCatalog: React.FC<CourseCatalogProps> = ({
  lang,
  onSelectCourse,
  onEnquireCourse,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const carouselRef = useRef<HTMLDivElement>(null);
  const isBn = lang === 'bn';

  const filteredCourses = COURSES.filter((c) =>
    selectedCategory === 'all' ? true : c.category === selectedCategory
  );

  const checkScroll = () => {
    if (!carouselRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    const index = Math.round(scrollLeft / 320);
    setActiveIndex(Math.min(Math.max(0, index), filteredCourses.length - 1));
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [filteredCourses.length]);

  const scroll = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: direction === 'left' ? -330 : 330,
      behavior: 'smooth',
    });
  };

  const categories = [
    { id: 'all', label: isBn ? 'সব কোর্স' : 'All' },
    { id: 'welding', label: isBn ? 'ওয়েল্ডিং' : 'Welding' },
    { id: 'fabrication', label: isBn ? 'ফ্যাব্রিকেশন' : 'Fabrication' },
    { id: 'civil', label: isBn ? 'প্লাম্বার ও রিগিং' : 'Plumbing & Rigging' },
  ];

  return (
    <section id="courses" className="py-12 sm:py-20 bg-[#F8F7F4] border-b border-slate-200/80 overflow-hidden w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F243E] tracking-tight font-condensed">
              {isBn ? 'ট্রেড কোর্সসমূহ' : 'Trade Courses'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {isBn ? 'হাতেকলমে প্রশিক্ষণের জন্য ১০টি বিশেষায়িত ট্রেড।' : '10 practical trades built for real industrial work.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs font-mono text-slate-400 mr-1 hidden sm:inline">
              {String(activeIndex + 1).padStart(2, '0')} / {String(filteredCourses.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-700 hover:border-slate-400 disabled:opacity-30 cursor-pointer"
              aria-label="Previous course"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-700 hover:border-slate-400 disabled:opacity-30 cursor-pointer"
              aria-label="Next course"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Minimal Underline Filter Tabs */}
        <div className="flex items-center gap-5 border-b border-slate-200 mb-6 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.id);
                if (carouselRef.current) carouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
              }}
              className={`pb-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'border-[#0F243E] text-[#0F243E]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Minimal Course Cards Carousel */}
        <div
          ref={carouselRef}
          onScroll={checkScroll}
          className="flex items-stretch gap-4 sm:gap-5 overflow-x-auto pb-2 scroll-smooth snap-x snap-mandatory no-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {filteredCourses.map((course) => (
            <article
              key={course.id}
              className="w-[260px] sm:w-[300px] shrink-0 snap-start bg-white border border-slate-200/90 rounded-lg overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div
                  onClick={() => onSelectCourse(course)}
                  className="relative aspect-[16/10] bg-[#071323] overflow-hidden cursor-pointer"
                >
                  <CourseHeroAnimation
                    courseId={course.id}
                    category={course.category}
                    variant="stage"
                    pauseWhenOffscreen
                  />
                </div>

                <div className="p-4">
                  <div className="text-[11px] text-slate-400 font-mono mb-1">
                    {String(course.number).padStart(2, '0')} · {isBn ? course.durationBn : course.durationEn}
                  </div>
                  <h3
                    onClick={() => onSelectCourse(course)}
                    className="text-base font-bold text-[#0F243E] leading-snug cursor-pointer hover:text-[#B45309] transition-colors truncate"
                  >
                    {isBn ? course.titleBn : course.titleEn}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {isBn ? course.taglineBn : course.taglineEn}
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => onSelectCourse(course)}
                  className="text-slate-600 hover:text-[#0F243E] font-medium transition-colors cursor-pointer"
                >
                  {isBn ? 'বিস্তারিত' : 'Details'}
                </button>
                <button
                  type="button"
                  onClick={() => onEnquireCourse(course)}
                  className="inline-flex items-center gap-1 font-semibold text-[#0F243E] hover:text-[#B45309] transition-colors cursor-pointer"
                >
                  <span>{isBn ? 'ভর্তি' : 'Enroll'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { GalleryItem, Language } from '../types/institute';
import { GALLERY_ITEMS } from '../data/instituteData';

interface WorkshopGalleryProps {
  lang: Language;
  onTalkWithUs: () => void;
}

export const WorkshopGallery: React.FC<WorkshopGalleryProps> = ({ lang, onTalkWithUs }) => {
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);
  const isBn = lang === 'bn';

  return (
    <section id="workshop" className="py-12 sm:py-20 bg-white border-b border-slate-200/80 overflow-hidden w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-6 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F243E] tracking-tight font-condensed">
            {isBn ? 'ওয়ার্কশপ গ্যালারি' : 'Inside the Workshop'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isBn ? 'আমাদের বাস্তব প্রশিক্ষণ ও ল্যাবের কিছু চিত্র।' : 'Real moments from our workshop floor.'}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {GALLERY_ITEMS.map((item) => (
            <figure
              key={item.id}
              onClick={() => setActiveItem(item)}
              className="group cursor-pointer"
            >
              <div className="aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden">
                <img
                  src={item.image}
                  alt={isBn ? item.titleBn : item.titleEn}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>
              <figcaption className="mt-2">
                <h4 className="text-xs sm:text-sm font-semibold text-[#0F243E] truncate">
                  {isBn ? item.titleBn : item.titleEn}
                </h4>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xs"
          onClick={() => setActiveItem(null)}
        >
          <button
            type="button"
            onClick={() => setActiveItem(null)}
            className="absolute top-4 right-4 text-white/80 hover:text-white p-2 cursor-pointer"
            aria-label="Close image"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="aspect-video max-h-[70vh] bg-black rounded-lg overflow-hidden">
              <img
                src={activeItem.image}
                alt={isBn ? activeItem.titleBn : activeItem.titleEn}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-4 text-white">
              <div>
                <h3 className="text-sm sm:text-base font-semibold">
                  {isBn ? activeItem.titleBn : activeItem.titleEn}
                </h3>
                <p className="text-xs text-slate-400">
                  {isBn ? activeItem.subtitleBn : activeItem.subtitleEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveItem(null);
                  onTalkWithUs();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E59E24] hover:bg-[#d6911c] text-slate-950 text-xs font-semibold rounded-md shrink-0 cursor-pointer"
              >
                <span>{isBn ? 'যোগাযোগ' : 'Enquire'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

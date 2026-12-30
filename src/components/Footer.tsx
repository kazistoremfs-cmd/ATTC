import React from 'react';
import { ArrowUp } from 'lucide-react';
import { Language } from '../types/institute';
import { INSTITUTE_INFO } from '../data/instituteData';

interface FooterProps {
  lang: Language;
}

export const Footer: React.FC<FooterProps> = ({ lang }) => {
  const isBn = lang === 'bn';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#091627] text-slate-400 text-xs border-t border-white/10 w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-7 border-b border-white/10">
          <div className="space-y-1">
            <span className="text-sm sm:text-base font-bold text-white uppercase tracking-tight font-condensed block">
              AL-ZAHID
            </span>
            <p className="text-xs text-slate-400">
              {isBn ? INSTITUTE_INFO.addressBn : INSTITUTE_INFO.addressEn}
            </p>
            <p className="text-xs text-slate-300 font-mono">
              {INSTITUTE_INFO.phoneDisplay}
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors self-start sm:self-center cursor-pointer"
          >
            <span>{isBn ? 'উপরে ফিরুন' : 'Back to top'}</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            © {new Date().getFullYear()} {INSTITUTE_INFO.nameEn}
          </span>
          <span>
            BTEB {INSTITUTE_INFO.btebCode} · EIIN {INSTITUTE_INFO.eiin} · Ashuganj, Brahmanbaria
          </span>
        </div>
      </div>
    </footer>
  );
};

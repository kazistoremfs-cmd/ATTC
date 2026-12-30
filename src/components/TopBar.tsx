import React, { useState } from 'react';
import { Phone, Globe, Menu, X } from 'lucide-react';
import { Language } from '../types/institute';
import { INSTITUTE_INFO } from '../data/instituteData';

interface TopBarProps {
  lang: Language;
  onToggleLang: () => void;
  onEnquireClick: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ lang, onToggleLang, onEnquireClick }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isBn = lang === 'bn';

  const navLinks = [
    { href: '#fees', label: isBn ? 'কোর্স ফি' : 'Fees' },
    { href: '#courses', label: isBn ? 'কোর্সসমূহ' : 'Courses' },
    { href: '#workshop', label: isBn ? 'ওয়ার্কশপ' : 'Workshop' },
    { href: '#overseas', label: isBn ? 'বিদেশ প্রস্তুতি' : 'Overseas' },
    { href: '#contact', label: isBn ? 'যোগাযোগ' : 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <a href="#" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-slate-200 bg-white shrink-0">
            <img
              src="./assets/aistudio/ATTC_logo_1f4e0eb2.png"
              alt="Al-Zahid Technical Training Center"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="leading-none">
            <span className="text-sm sm:text-base font-bold tracking-tight text-[#0F243E] uppercase font-condensed block">
              AL-ZAHID
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              {isBn ? 'টেকনিক্যাল ট্রেইনিং সেন্টার' : 'Technical Training Center'}
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7 text-sm text-slate-600">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#0F243E] transition-colors whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0F243E] transition-colors cursor-pointer"
            title={isBn ? 'Switch to English' : 'বাংলায় দেখুন'}
          >
            <Globe className="w-3.5 h-3.5 text-slate-400" />
            <span>{isBn ? 'EN' : 'বাংলা'}</span>
          </button>

          <button
            type="button"
            onClick={onEnquireClick}
            className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#0F243E] hover:bg-[#163459] rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            {isBn ? 'ভর্তি আবেদন' : 'Apply'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 text-slate-700 hover:text-[#0F243E] cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200/80 px-4 py-3">
          <nav className="flex flex-col text-sm text-slate-700 divide-y divide-slate-100">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 hover:text-[#0F243E] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-3 mt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onEnquireClick();
              }}
              className="flex-1 py-2.5 text-xs font-semibold text-white bg-[#0F243E] rounded-md cursor-pointer"
            >
              {isBn ? 'ভর্তি আবেদন' : 'Apply Now'}
            </button>
            <a
              href={`tel:${INSTITUTE_INFO.phoneCall}`}
              className="flex-1 py-2.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-md inline-flex items-center justify-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-[#E59E24]" />
              <span>{isBn ? 'কল করুন' : 'Call'}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

import React from 'react';
import { ArrowUp } from 'lucide-react';
import { Language } from '../types/plant';
import { UI_COPY } from '../data/translations';
import { CreditsBlock } from './CreditsBlock';

interface FooterProps {
  lang: Language;
  onNavigate: (route: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ lang, onNavigate }) => {
  const copy = UI_COPY[lang];

  return (
    <footer className="bg-[#091A13] border-t border-white/10 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[11px] uppercase tracking-widest text-[#D9B872] font-medium">
              {copy.sections.about.programValue}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
              {copy.siteTitle}
            </h2>
            <p className="text-sm text-[#D9B872] font-serif italic">
              {copy.siteSubtitle}
            </p>
            <p className="text-sm text-[#BDD0C4] leading-relaxed max-w-md pt-2">
              {copy.footer.disclaimer}
            </p>
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('archive')}
                className="px-4 py-2 text-xs font-semibold bg-[#D9B872] text-[#0E241B] rounded-md hover:bg-[#E5C98B] transition-colors cursor-pointer"
              >
                {copy.footer.exploreArchive}
              </button>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C5D6CC] hover:text-white transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.footer.backToTop}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <CreditsBlock lang={lang} compact dark />
          </div>
        </div>

        <div className="mt-10 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] text-[#8EA697]">
          <span>{copy.institutionShort}</span>
          <span className="sm:text-right">{copy.footer.builderCredit}</span>
        </div>
      </div>
    </footer>
  );
};

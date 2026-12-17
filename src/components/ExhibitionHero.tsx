import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { Language } from '../types/plant';
import { UI_COPY } from '../data/translations';
import { EXHIBITION_PLATES } from '../data/images';

interface ExhibitionHeroProps {
  lang: Language;
  onExploreArchive: () => void;
  onScrollToStory: () => void;
}

export const ExhibitionHero: React.FC<ExhibitionHeroProps> = ({
  lang,
  onExploreArchive,
  onScrollToStory,
}) => {
  const hero = UI_COPY[lang].hero;

  return (
    <section className="relative overflow-hidden bg-[#0E241B] text-white border-b border-[#1E4031]">
      {/* Subtle botanical museum gallery ambient lighting */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(217,184,114,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(27,67,50,0.65),transparent_60%)]"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24">
        {/* Museum Exhibition Placard Line */}
        <div className="pb-6 mb-10 border-b border-white/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs tracking-widest uppercase">
          <span className="text-[#D9B872] font-medium">{hero.exhibitionLabel}</span>
          <span className="text-[#B8CBBF]">{UI_COPY[lang].institutionShort}</span>
        </div>

        {/* Asymmetric Museum Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Editorial Headline & Introduction */}
          <div className="lg:col-span-6 space-y-6">
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.9rem] font-semibold text-white leading-[1.06] tracking-tight text-balance">
              {hero.headline}
            </h1>
            <p className="font-serif italic text-xl sm:text-2xl text-[#D9B872]">
              {hero.subheadline}
            </p>

            <div className="pt-2 space-y-4 text-[15px] sm:text-base text-[#DCE6DF] leading-relaxed max-w-prose">
              {hero.leadParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreArchive}
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#D9B872] text-[#0E241B] text-sm font-semibold rounded-md hover:bg-[#E5C98B] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                <span>{hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onScrollToStory}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#E8F0EB] hover:text-white underline underline-offset-4 decoration-white/35 hover:decoration-[#D9B872] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{hero.secondaryCta}</span>
              </button>
            </div>

            <div className="pt-8 hidden lg:flex items-center gap-2 text-xs tracking-wider uppercase text-[#A4BAAD]">
              <ArrowDown className="w-3.5 h-3.5 text-[#D9B872]" aria-hidden="true" />
              <span>{hero.scrollCue}</span>
            </div>
          </div>

          {/* Asymmetric Dual-Plate Gallery-Matted Botanical Photography Collage */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-4 sm:gap-6 items-end">
            <figure className="col-span-12 sm:col-span-7">
              <div className="p-2 bg-white shadow-2xl border border-white/25">
                <div className="aspect-[4/3] overflow-hidden bg-[#132E23]">
                  <img
                    src={EXHIBITION_PLATES.heroCourtyard}
                    alt={hero.collageCaptions.courtyard}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <figcaption className="mt-3 text-xs font-serif italic text-[#C5D6CC] leading-relaxed">
                {hero.collageCaptions.courtyard}
              </figcaption>
            </figure>

            <figure className="col-span-12 sm:col-span-5 sm:mt-10">
              <div className="p-2 bg-white shadow-2xl border border-white/25">
                <div className="aspect-[3/4] overflow-hidden bg-[#132E23]">
                  <img
                    src={EXHIBITION_PLATES.archivalHerbarium}
                    alt={hero.collageCaptions.herbarium}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <figcaption className="mt-3 text-xs font-serif italic text-[#C5D6CC] leading-relaxed">
                {hero.collageCaptions.herbarium}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
};

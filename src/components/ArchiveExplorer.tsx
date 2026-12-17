import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { Language, PlantCategory, PlantProfile } from '../types/plant';
import { CATEGORY_LABELS, UI_COPY } from '../data/translations';
import { PLANT_IMAGES } from '../data/images';
import { BotanicalImage } from './BotanicalImage';

interface ArchiveExplorerProps {
  plants: PlantProfile[];
  lang: Language;
  onSelectPlant: (id: string) => void;
}

const CATEGORIES: PlantCategory[] = [
  'courtyard-sacred',
  'herbaceous-marsh',
  'trees-bark',
  'roots-rhizomes',
  'culinary-spices',
  'climbers-shrubs',
];

export const ArchiveExplorer: React.FC<ArchiveExplorerProps> = ({
  plants,
  lang,
  onSelectPlant,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PlantCategory | 'all'>('all');
  const copy = UI_COPY[lang].archive;

  const filteredPlants = useMemo(() => {
    const q = query.trim().toLowerCase();
    return plants.filter((plant) => {
      if (selectedCategory !== 'all' && plant.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        plant.identity.englishName,
        plant.identity.bengaliName,
        plant.identity.bengaliTransliteration,
        plant.identity.scientificName,
        plant.identity.family,
        plant.identity.synonyms.join(' '),
        plant.identity.regionalNames.en,
        plant.identity.regionalNames.bn,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [plants, query, selectedCategory]);

  const getHighestEvidenceLabel = (plant: PlantProfile) => {
    const m = UI_COPY[lang].monograph.evidenceMatrix;
    if (plant.evidenceAssessment.establishedClinicalBenefit) return m.established;
    if (plant.evidenceAssessment.humanResearch) return m.human;
    if (plant.evidenceAssessment.preclinicalEvidence) return m.preclinical;
    if (plant.evidenceAssessment.laboratoryEvidence) return m.laboratory;
    return m.traditional;
  };

  return (
    <section className="py-12 sm:py-16 bg-[#FAFBF9] min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Archive Header */}
        <div className="pb-8 border-b border-[#DCE3DC]">
          <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold mb-2">
            {copy.kicker}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#111814] text-balance">
            {copy.title}
          </h1>
          <p className="mt-3 text-base text-[#37483E] max-w-2xl leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        {/* Search & Category Controls */}
        <div className="py-8 space-y-5 border-b border-[#DCE3DC]">
          <div className="relative max-w-xl">
            <Search
              className="w-4 h-4 text-[#4B5E52] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchPlaceholder}
              className="w-full pl-10 pr-10 py-3 bg-white border border-[#DCE3DC] rounded-md text-sm text-[#111814] placeholder:text-[#4B5E52]/70 focus:outline-none focus:border-[#14532D] shadow-xs"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#4B5E52] hover:text-[#111814] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Botanical category filter"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-[#14532D] text-white'
                  : 'bg-[#EFF3EF] text-[#37483E] hover:bg-[#E1EAE2]'
              }`}
            >
              {copy.allCategories}
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-[#14532D] text-white'
                    : 'bg-[#EFF3EF] text-[#37483E] hover:bg-[#E1EAE2]'
                }`}
              >
                {CATEGORY_LABELS[cat][lang]}
              </button>
            ))}
          </div>

          <p className="text-xs text-[#4B5E52] font-mono tabular-nums">
            {copy.showingCount} {filteredPlants.length} {copy.ofCount}
          </p>
        </div>

        {/* Archive Grid */}
        {filteredPlants.length === 0 ? (
          <div className="py-16 text-center max-w-md mx-auto space-y-4">
            <p className="text-base text-[#37483E]">{copy.noResults}</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 text-xs font-medium bg-[#14532D] text-white rounded-md hover:bg-[#0F3F22] cursor-pointer"
            >
              {copy.resetFilters}
            </button>
          </div>
        ) : (
          <div className="pt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredPlants.map((plant) => {
              const images = PLANT_IMAGES[plant.id] || [];
              const primaryTitle =
                lang === 'en'
                  ? plant.identity.englishName
                  : plant.identity.bengaliName;
              const secondaryTitle =
                lang === 'en'
                  ? plant.identity.bengaliName
                  : plant.identity.englishName;

              return (
                <article
                  key={plant.id}
                  className="flex flex-col justify-between p-5 bg-white border border-[#DCE3DC] hover:border-[#14532D]/45 transition-colors group shadow-[0_1px_2px_rgba(17,24,20,0.03)]"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectPlant(plant.id)}
                      className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D]"
                    >
                      <BotanicalImage
                        images={images}
                        alt={`${plant.identity.englishName} (${plant.identity.scientificName})`}
                        scientificName={plant.identity.scientificName}
                        accessionNumber={plant.accessionNumber}
                        lang={lang}
                        showAttribution={false}
                      />
                    </button>

                    {/* Zero-pill unboxed metadata line */}
                    <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4B5E52]">
                      <span className="font-mono tabular-nums text-[#14532D] font-semibold">
                        {plant.accessionNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{plant.identity.family}</span>
                      <span aria-hidden="true">·</span>
                      <span>{CATEGORY_LABELS[plant.category][lang]}</span>
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-[#111814] leading-snug">
                      <button
                        type="button"
                        onClick={() => onSelectPlant(plant.id)}
                        className="text-left hover:text-[#14532D] transition-colors cursor-pointer"
                      >
                        {primaryTitle}
                      </button>
                    </h2>

                    <p className="text-sm text-[#37483E] mt-0.5">
                      <span>{secondaryTitle}</span>
                      <span className="mx-2 text-[#9EB0A4]">·</span>
                      <span className="italic font-serif text-[#4B5E52]">
                        {plant.identity.scientificName}
                      </span>
                    </p>

                    <p className="mt-3 text-sm text-[#37483E] leading-relaxed line-clamp-3">
                      {plant.shortSummary[lang]}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#EDF1ED] flex items-center justify-between gap-4 text-xs">
                    <span className="text-[#4B5E52] truncate">
                      {getHighestEvidenceLabel(plant)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectPlant(plant.id)}
                      className="inline-flex items-center gap-1.5 font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{copy.readMonograph}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Language, PlantProfile } from '../types/plant';
import { CATEGORY_LABELS, UI_COPY } from '../data/translations';
import { EXHIBITION_PLATES, PLANT_IMAGES } from '../data/images';
import { BotanicalImage } from './BotanicalImage';
import { CreditsBlock } from './CreditsBlock';
import { SpecimenQRPlaque } from './SpecimenQRPlaque';
import { SpeakAloudButton } from './SpeakAloudButton';

interface EditorialSectionsProps {
  lang: Language;
  plants: PlantProfile[];
  onOpenArchive: () => void;
  onSelectPlant: (id: string) => void;
}

export const EditorialSections: React.FC<EditorialSectionsProps> = ({
  lang,
  plants,
  onOpenArchive,
  onSelectPlant,
}) => {
  const [qrPlantId, setQrPlantId] = useState<string>(plants[0]?.id || 'tulsi');
  const s = UI_COPY[lang].sections;

  // Highlighted 6 diverse specimens for the exhibition preview
  const featuredIds = ['tulsi', 'thankuni', 'brahmi', 'chatim', 'amla', 'aparajita'];
  const featuredPlants = featuredIds
    .map((id) => plants.find((p) => p.id === id))
    .filter((p): p is PlantProfile => Boolean(p));
  const selectedQrPlant = plants.find((p) => p.id === qrPlantId) || plants[0];

  return (
    <div>
      {/* 01. THE STORY BEHIND THE GREEN */}
      <section id="story" className="py-16 sm:py-24 bg-[#FAFBF9] border-b border-[#DCE3DC]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold mb-2">
              {s.story.index}. {s.story.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#111814] leading-tight text-balance">
              {s.story.title}
            </h2>
            <p className="mt-4 font-serif italic text-xl text-[#37483E] leading-relaxed">
              {s.story.lead}
            </p>
            <div className="mt-5">
              <SpeakAloudButton
                id={`section-story-${lang}`}
                text={`${s.story.title}. ${s.story.lead} ${s.story.paragraphs.join(' ')}`}
                lang={lang}
                label={lang === 'bn' ? 'প্রথম অধ্যায় শুনুন' : 'Listen to Chapter 01'}
              />
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-5 text-base text-[#26332C] leading-relaxed max-w-prose">
              {s.story.paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#14532D]'
                      : ''
                  }
                >
                  {para}
                </p>
              ))}
            </div>

            <div className="lg:col-span-5 space-y-6">
              <figure>
                <div className="p-2 bg-white border border-[#DCE3DC] shadow-md">
                  <div className="aspect-[16/9] overflow-hidden bg-[#EFF3EF]">
                    <img
                      src={EXHIBITION_PLATES.ruralBengalCourtyard}
                      alt={s.story.imageCaption}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-2.5 text-xs font-serif italic text-[#4B5E52]">
                  {s.story.imageCaption}
                </figcaption>
              </figure>

              <aside className="py-6 px-6 bg-[#EFF3EF] border-t-2 border-b border-[#14532D]/30">
                <blockquote className="font-serif italic text-xl sm:text-2xl text-[#14532D] leading-snug">
                  {s.story.pullQuote}
                </blockquote>
              </aside>
            </div>
          </div>
        </div>
      </section>

      {/* 02. THE DISAPPEARING TRADITION */}
      <section
        id="disappearing"
        className="py-16 sm:py-24 bg-[#EFF3EF] border-b border-[#DCE3DC]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold mb-2">
                {s.disappearing.index}. {s.disappearing.kicker}
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#111814] leading-tight text-balance">
                {s.disappearing.title}
              </h2>
              <p className="mt-4 text-lg text-[#26332C] leading-relaxed">
                {s.disappearing.lead}
              </p>
              <p className="mt-4 text-sm sm:text-base text-[#4B5E52] leading-relaxed">
                {s.disappearing.intro}
              </p>
              <div className="mt-5">
                <SpeakAloudButton
                  id={`section-disappearing-${lang}`}
                  text={`${s.disappearing.title}. ${s.disappearing.lead} ${s.disappearing.comparison
                    .map((c) => `${c.era}: ${c.count}. ${c.detail}`)
                    .join(' ')} ${s.disappearing.centralMessage}`}
                  lang={lang}
                  label={lang === 'bn' ? 'দ্বিতীয় অধ্যায় শুনুন' : 'Listen to Chapter 02'}
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure>
                <div className="p-2 bg-white border border-[#DCE3DC] shadow-md">
                  <div className="aspect-[4/3] overflow-hidden bg-[#FAFBF9]">
                    <img
                      src={EXHIBITION_PLATES.shrinkingCourtyardPots}
                      alt={s.disappearing.imageCaption}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-2.5 text-xs font-serif italic text-[#4B5E52]">
                  {s.disappearing.imageCaption}
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Generational Household Plant Comparison Strip */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {s.disappearing.comparison.map((item, idx) => (
              <div
                key={idx}
                className={`p-6 border ${
                  idx === 0
                    ? 'bg-white border-[#DCE3DC]'
                    : idx === 1
                    ? 'bg-white border-[#D9B872]'
                    : 'bg-[#0E241B] text-white border-[#1E4031]'
                }`}
              >
                <p
                  className={`text-xs uppercase tracking-widest font-semibold ${
                    idx === 2 ? 'text-[#D9B872]' : 'text-[#14532D]'
                  }`}
                >
                  {item.era}
                </p>
                <p
                  className={`mt-2 font-serif text-2xl sm:text-3xl font-bold ${
                    idx === 2 ? 'text-white' : 'text-[#111814]'
                  }`}
                >
                  {item.count}
                </p>
                <p
                  className={`mt-2.5 text-sm leading-relaxed ${
                    idx === 2 ? 'text-[#D3DFD7]' : 'text-[#37483E]'
                  }`}
                >
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {s.disappearing.factors.map((factor, idx) => (
              <div
                key={idx}
                className="p-6 bg-white border border-[#DCE3DC] shadow-[0_1px_2px_rgba(17,24,20,0.03)]"
              >
                <span className="font-mono text-xs text-[#14532D] font-semibold tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#111814]">
                  {factor.title}
                </h3>
                <p className="mt-2 text-sm text-[#37483E] leading-relaxed">
                  {factor.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Central Exhibition Thesis */}
          <div className="mt-14 py-9 px-6 sm:px-12 bg-[#0E241B] text-white border border-[#1E4031] text-center max-w-4xl mx-auto shadow-lg">
            <p className="text-xs uppercase tracking-widest text-[#D9B872] font-medium mb-2.5">
              {s.disappearing.centralMessageLabel}
            </p>
            <p className="font-serif italic text-2xl sm:text-3xl text-white leading-snug text-balance">
              “{s.disappearing.centralMessage}”
            </p>
          </div>
        </div>
      </section>

      {/* 03. THE GENERATIONAL KNOWLEDGE GAP */}
      <section
        id="generational"
        className="py-16 sm:py-24 bg-[#FAFBF9] border-b border-[#DCE3DC]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <figure>
              <div className="p-2 bg-white border border-[#DCE3DC] shadow-md">
                <div className="aspect-[16/9] overflow-hidden bg-[#EFF3EF]">
                  <img
                    src={EXHIBITION_PLATES.generationalHeritage}
                    alt={s.generational.imageCaption}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <figcaption className="mt-3 text-xs font-serif italic text-[#4B5E52]">
                {s.generational.imageCaption}
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold">
              {s.generational.index}. {s.generational.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#111814] leading-tight text-balance">
              {s.generational.title}
            </h2>
            <p className="font-serif italic text-lg text-[#37483E]">
              {s.generational.lead}
            </p>
            <div className="space-y-4 text-sm sm:text-base text-[#26332C] leading-relaxed">
              {s.generational.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED ARCHIVE PREVIEW */}
      <section className="py-16 sm:py-24 bg-[#EFF3EF] border-b border-[#DCE3DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#D0DCD2]">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold mb-2">
                {s.featured.kicker}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#111814]">
                {s.featured.title}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#37483E] max-w-2xl">
                {s.featured.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenArchive}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-md hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <span>{s.featured.viewAll}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredPlants.map((plant) => (
              <article
                key={plant.id}
                className="p-4 bg-white border border-[#DCE3DC] hover:border-[#14532D]/45 transition-colors group"
              >
                <button
                  type="button"
                  onClick={() => onSelectPlant(plant.id)}
                  className="w-full text-left cursor-pointer"
                >
                  <BotanicalImage
                    images={PLANT_IMAGES[plant.id] || []}
                    alt={`${plant.identity.englishName} (${plant.identity.scientificName})`}
                    scientificName={plant.identity.scientificName}
                    accessionNumber={plant.accessionNumber}
                    lang={lang}
                    showAttribution={false}
                  />
                </button>
                <div className="mt-4 text-xs text-[#4B5E52] flex items-center gap-2">
                  <span className="font-mono tabular-nums text-[#14532D] font-semibold">
                    {plant.accessionNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{CATEGORY_LABELS[plant.category][lang]}</span>
                </div>
                <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#111814]">
                  <button
                    type="button"
                    onClick={() => onSelectPlant(plant.id)}
                    className="text-left hover:text-[#14532D] transition-colors cursor-pointer"
                  >
                    {lang === 'en'
                      ? plant.identity.englishName
                      : plant.identity.bengaliName}
                  </button>
                </h3>
                <p className="text-xs italic font-serif text-[#4B5E52] mt-0.5">
                  {plant.identity.scientificName}
                </p>
                <p className="mt-2.5 text-sm text-[#37483E] line-clamp-2 leading-relaxed">
                  {plant.shortSummary[lang]}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 04. TRADITIONAL KNOWLEDGE & MODERN SCIENCE */}
      <section id="science" className="py-16 sm:py-24 bg-[#FAFBF9] border-b border-[#DCE3DC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold mb-2">
                {s.science.index}. {s.science.kicker}
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#111814] leading-tight text-balance">
                {s.science.title}
              </h2>
              <p className="mt-4 font-serif italic text-xl text-[#37483E]">
                {s.science.lead}
              </p>
              <p className="mt-4 text-base text-[#26332C] leading-relaxed">
                {s.science.intro}
              </p>
            </div>

            <div className="lg:col-span-5">
              <figure>
                <div className="p-2 bg-white border border-[#DCE3DC] shadow-md">
                  <div className="aspect-[4/3] overflow-hidden bg-[#EFF3EF]">
                    <img
                      src={EXHIBITION_PLATES.ethnobotanyScienceBench}
                      alt={s.science.imageCaption}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-2.5 text-xs font-serif italic text-[#4B5E52]">
                  {s.science.imageCaption}
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {s.science.pillars.map((pillar, i) => (
              <div key={i} className="p-6 bg-white border border-[#DCE3DC] shadow-[0_1px_2px_rgba(17,24,20,0.03)]">
                <h3 className="font-serif text-xl font-semibold text-[#14532D]">
                  {pillar.name}
                </h3>
                <p className="mt-2.5 text-sm text-[#37483E] leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>

          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#111814] mb-5">
              {s.science.tiersHeading}
            </h3>
            <div className="border border-[#DCE3DC] bg-white divide-y divide-[#E7EDE8]">
              {s.science.tiers.map((item, i) => (
                <div
                  key={i}
                  className="p-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline"
                >
                  <p className="md:col-span-4 text-sm font-semibold text-[#14532D]">
                    {item.tier}
                  </p>
                  <p className="md:col-span-8 text-sm text-[#37483E] leading-relaxed">
                    {item.meaning}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05. RESEARCH AND SURVEY */}
      <section
        id="research"
        className="py-16 sm:py-24 bg-[#EFF3EF] border-b border-[#DCE3DC]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold mb-2">
              {s.research.index}. {s.research.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#111814] leading-tight text-balance">
              {s.research.title}
            </h2>
            <p className="mt-4 text-lg text-[#37483E] leading-relaxed">
              {s.research.lead}
            </p>
            <div className="mt-5">
              <SpeakAloudButton
                id={`section-research-${lang}`}
                text={`${s.research.title}. ${s.research.lead} ${s.research.blocks
                  .map((b) => `${b.heading}: ${b.body}`)
                  .join(' ')}`}
                lang={lang}
                label={lang === 'bn' ? 'গবেষণা ও সমীক্ষা শুনুন' : 'Listen to Field Survey'}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {s.research.blocks.map((block, i) => (
              <div
                key={i}
                className={`p-7 bg-white border border-[#DCE3DC] shadow-[0_1px_2px_rgba(17,24,20,0.03)] ${
                  i === s.research.blocks.length - 1 ? 'md:col-span-2 bg-[#F8FAF8]' : ''
                }`}
              >
                <span className="font-mono text-xs text-[#14532D] font-semibold tabular-nums">
                  0{i + 1}
                </span>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#111814]">
                  {block.heading}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#26332C] leading-relaxed">
                  {block.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06. CONSERVATION */}
      <section
        id="conservation"
        className="py-16 sm:py-24 bg-[#FAFBF9] border-b border-[#DCE3DC]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold">
                {s.conservation.index}. {s.conservation.kicker}
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#111814] leading-tight text-balance">
                {s.conservation.title}
              </h2>
              <p className="text-lg text-[#37483E] leading-relaxed">
                {s.conservation.lead}
              </p>
              <div className="pt-1">
                <SpeakAloudButton
                  id={`section-conservation-${lang}`}
                  text={`${s.conservation.title}. ${s.conservation.lead} ${s.conservation.actions
                    .map((a) => `${a.title}: ${a.desc}`)
                    .join(' ')}`}
                  lang={lang}
                  label={lang === 'bn' ? 'সমাধান ও সংরক্ষণ শুনুন' : 'Listen to Solutions'}
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure>
                <div className="p-2 bg-white border border-[#DCE3DC] shadow-md">
                  <div className="aspect-[4/3] overflow-hidden bg-[#EFF3EF]">
                    <img
                      src={EXHIBITION_PLATES.conservationGarden}
                      alt={s.conservation.imageCaption}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-3 text-xs font-serif italic text-[#4B5E52]">
                  {s.conservation.imageCaption}
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 pt-4">
            {s.conservation.actions.map((act, i) => (
              <div key={i} className="pt-4 border-t border-[#DCE3DC]">
                <h3 className="font-serif text-xl font-semibold text-[#111814]">
                  {act.title}
                </h3>
                <p className="mt-2 text-sm text-[#37483E] leading-relaxed">
                  {act.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive Botanical Model & Digital QR Code Exhibition Showcase */}
          {selectedQrPlant && (
            <div className="p-6 sm:p-8 bg-[#EFF3EF] border border-[#DCE3DC] space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl space-y-2">
                  <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold">
                    {s.conservation.qrShowcase.kicker}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
                    {s.conservation.qrShowcase.title}
                  </h3>
                  <p className="text-sm text-[#37483E] leading-relaxed">
                    {s.conservation.qrShowcase.desc}
                  </p>
                </div>

                <div className="w-full lg:w-72 shrink-0">
                  <label
                    htmlFor="qr-plant-select"
                    className="block text-xs font-medium text-[#4B5E52] mb-1.5"
                  >
                    {s.conservation.qrShowcase.selectLabel}
                  </label>
                  <select
                    id="qr-plant-select"
                    value={qrPlantId}
                    onChange={(e) => setQrPlantId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#DCE3DC] rounded-md text-sm text-[#111814] focus:outline-none focus:border-[#14532D]"
                  >
                    {plants.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.accessionNumber} ·{' '}
                        {lang === 'en' ? p.identity.englishName : p.identity.bengaliName} (
                        {p.identity.scientificName})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <SpecimenQRPlaque plant={selectedQrPlant} lang={lang} compact />
            </div>
          )}
        </div>
      </section>

      {/* 07. REFERENCES & IMAGE ATTRIBUTIONS */}
      <section
        id="references"
        className="py-16 sm:py-24 bg-[#EFF3EF] border-b border-[#DCE3DC]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold mb-2">
              {s.references.index}. {s.references.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#111814] leading-tight text-balance">
              {s.references.title}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#37483E] leading-relaxed">
              {s.references.lead}
            </p>
          </div>

          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#111814] mb-5">
              {s.references.primarySourcesTitle}
            </h3>
            <div className="bg-white border border-[#DCE3DC] divide-y divide-[#E7EDE8] px-5 sm:px-6">
              {s.references.primarySources.map((src, i) => (
                <div
                  key={i}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-medium text-sm sm:text-base text-[#111814]">
                      {src.name}
                    </p>
                    <p className="text-xs sm:text-sm text-[#4B5E52] mt-0.5">
                      {src.desc}
                    </p>
                  </div>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>{src.url.replace('https://', '').replace(/\/$/, '')}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Complete 30-Species Wikimedia Photography Attribution Directory */}
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#111814]">
              {s.references.photoDirectoryTitle}
            </h3>
            <p className="text-sm text-[#4B5E52] mt-1 mb-6">
              {s.references.photoDirectorySubtitle}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {plants.map((plant) => {
                const imgs = PLANT_IMAGES[plant.id] || [];
                const primary = imgs[0];
                if (!primary) return null;
                return (
                  <div
                    key={plant.id}
                    className="p-3.5 bg-white border border-[#DCE3DC] flex flex-col justify-between gap-2"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectPlant(plant.id)}
                        className="font-medium text-sm text-[#111814] hover:text-[#14532D] text-left cursor-pointer"
                      >
                        <span className="font-mono text-xs text-[#14532D] font-semibold mr-1.5">
                          {plant.accessionNumber}
                        </span>
                        {lang === 'en'
                          ? plant.identity.englishName
                          : plant.identity.bengaliName}{' '}
                        <span className="italic font-serif font-normal text-[#4B5E52]">
                          ({plant.identity.scientificName})
                        </span>
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#4B5E52]">
                      <span>{primary.artist}</span>
                      <span aria-hidden="true">·</span>
                      <span>{primary.license}</span>
                      <span aria-hidden="true">·</span>
                      <a
                        href={primary.pageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#14532D] hover:underline font-medium"
                      >
                        <span>Commons File</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 08. ABOUT THE PROJECT & OFFICIAL CREDITS */}
      <section id="credits" className="py-16 sm:py-24 bg-[#FAFBF9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold mb-2">
              {s.about.index}. {s.about.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#111814] leading-tight text-balance">
              {s.about.title}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#37483E] leading-relaxed">
              {s.about.lead}
            </p>
          </div>

          <div className="p-7 sm:p-12 bg-[#0E241B] text-white border border-[#1E4031] shadow-xl">
            <CreditsBlock lang={lang} dark />
          </div>
        </div>
      </section>
    </div>
  );
};

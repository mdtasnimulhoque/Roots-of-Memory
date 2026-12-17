import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Minus,
} from 'lucide-react';
import { Language, PlantProfile } from '../types/plant';
import { CATEGORY_LABELS, UI_COPY } from '../data/translations';
import { PLANT_IMAGES } from '../data/images';
import { BotanicalImage } from './BotanicalImage';
import { SpecimenQRPlaque } from './SpecimenQRPlaque';
import { SpeakAloudButton } from './SpeakAloudButton';

interface PlantMonographProps {
  plant: PlantProfile;
  allPlants: PlantProfile[];
  lang: Language;
  onBackToArchive: () => void;
  onSelectPlant: (id: string) => void;
}

export const PlantMonograph: React.FC<PlantMonographProps> = ({
  plant,
  allPlants,
  lang,
  onBackToArchive,
  onSelectPlant,
}) => {
  const images = PLANT_IMAGES[plant.id] || [];
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  useEffect(() => {
    setSelectedImageIdx(0);
  }, [plant.id]);

  const copy = UI_COPY[lang].monograph;
  const currentIdx = allPlants.findIndex((p) => p.id === plant.id);
  const prevPlant =
    currentIdx > 0 ? allPlants[currentIdx - 1] : allPlants[allPlants.length - 1];
  const nextPlant =
    currentIdx < allPlants.length - 1 ? allPlants[currentIdx + 1] : allPlants[0];

  const primaryTitle =
    lang === 'en' ? plant.identity.englishName : plant.identity.bengaliName;
  const secondaryTitle =
    lang === 'en' ? plant.identity.bengaliName : plant.identity.englishName;

  const evidenceRows = [
    {
      label: copy.evidenceMatrix.traditional,
      active: plant.evidenceAssessment.traditionalDocumentation,
    },
    {
      label: copy.evidenceMatrix.laboratory,
      active: plant.evidenceAssessment.laboratoryEvidence,
    },
    {
      label: copy.evidenceMatrix.preclinical,
      active: plant.evidenceAssessment.preclinicalEvidence,
    },
    {
      label: copy.evidenceMatrix.human,
      active: plant.evidenceAssessment.humanResearch,
    },
    {
      label: copy.evidenceMatrix.established,
      active: plant.evidenceAssessment.establishedClinicalBenefit,
    },
  ];

  return (
    <article className="bg-[#FAFBF9] py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Breadcrumb */}
        <div className="mb-8">
          <button
            type="button"
            onClick={onBackToArchive}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-[#14532D] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copy.backToArchive}</span>
          </button>
        </div>

        {/* Museum Accession Title Header */}
        <header className="pb-8 border-b border-[#DCE3DC]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4B5E52] mb-3">
            <span className="font-mono tabular-nums font-semibold text-[#14532D]">
              {plant.accessionNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span>{plant.identity.family}</span>
            <span aria-hidden="true">·</span>
            <span>{CATEGORY_LABELS[plant.category][lang]}</span>
            <span aria-hidden="true">·</span>
            <span>{plant.bengalHouseholdPresence[lang]}</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#111814] leading-[1.1] text-balance">
            {primaryTitle}
          </h1>

          <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="text-xl sm:text-2xl text-[#37483E] font-serif">
              {secondaryTitle}
            </p>
            <span className="text-[#9EB0A4]" aria-hidden="true">
              /
            </span>
            <p className="text-lg sm:text-xl font-serif italic text-[#14532D]">
              {plant.identity.scientificName}{' '}
              <span className="not-italic text-sm text-[#4B5E52]">
                {plant.identity.authority}
              </span>
            </p>
          </div>

          <p className="mt-5 text-base sm:text-lg text-[#37483E] leading-relaxed max-w-3xl">
            {plant.shortSummary[lang]}
          </p>

          {/* Specimen Audio Narration Controls */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <SpeakAloudButton
              id={`monograph-overview-${plant.id}-${lang}`}
              text={
                lang === 'bn'
                  ? `${plant.identity.bengaliName}, বৈজ্ঞানিক নাম ${plant.identity.scientificName}। ${plant.shortSummary.bn} ${plant.introduction.bn} ঐতিহ্যবাহী গুরুত্ব: ${plant.traditionalAndCulturalSignificance.bn}`
                  : `${plant.identity.englishName}, scientific name ${plant.identity.scientificName}. ${plant.shortSummary.en} ${plant.introduction.en} Cultural significance: ${plant.traditionalAndCulturalSignificance.en}`
              }
              lang={lang}
              variant="primary"
              label={
                lang === 'bn'
                  ? 'নমুনার পরিচিতি শুনে নিন'
                  : 'Listen to Specimen Guide'
              }
            />
            <SpeakAloudButton
              id={`monograph-science-${plant.id}-${lang}`}
              text={
                lang === 'bn'
                  ? `${plant.identity.bengaliName} সম্পর্কে প্রচলিত ব্যবহার, বিজ্ঞান ও সতর্কতা। ${plant.traditionallyReportedUses.bn} আধুনিক গবেষণা: ${plant.modernScientificResearch.bn} প্রমাণ মূল্যায়ন: ${plant.evidenceAssessment.summary.bn} সতর্কতা: ${plant.safetyAndPrecautions.bn}`
                  : `Traditional uses, scientific evidence, and safety for ${plant.identity.englishName}. ${plant.traditionallyReportedUses.en} Modern research: ${plant.modernScientificResearch.en} Evidence summary: ${plant.evidenceAssessment.summary.en} Safety notice: ${plant.safetyAndPrecautions.en}`
              }
              lang={lang}
              variant="subtle"
              label={
                lang === 'bn'
                  ? 'ব্যবহার, বিজ্ঞান ও সতর্কতা শুনুন'
                  : 'Listen: Uses, Science & Safety'
              }
            />
          </div>
        </header>

        {/* Photo Gallery + Accession Identity Grid */}
        <section className="py-10 border-b border-[#DCE3DC] grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="p-2 bg-white border border-[#DCE3DC] shadow-sm">
              <BotanicalImage
                images={images}
                alt={`${plant.identity.englishName} (${plant.identity.scientificName})`}
                scientificName={plant.identity.scientificName}
                accessionNumber={plant.accessionNumber}
                lang={lang}
                selectedIndex={selectedImageIdx}
              />
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-3 pt-1">
                {images.map((img, idx) => (
                  <button
                    key={img.pageUrl}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={`${copy.photoCreditPrefix} ${idx + 1}`}
                    className={`w-20 h-16 overflow-hidden border transition-opacity cursor-pointer bg-white p-0.5 ${
                      selectedImageIdx === idx
                        ? 'border-[#14532D] ring-1 ring-[#14532D] opacity-100'
                        : 'border-[#DCE3DC] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`${plant.identity.scientificName} thumbnail ${idx + 1}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Section A: Botanical Identity */}
          <div className="lg:col-span-6 p-6 bg-white border border-[#DCE3DC]">
            <h2 className="font-serif text-2xl font-semibold text-[#111814] pb-3 border-b border-[#DCE3DC]">
              {copy.sections.A}
            </h2>
            <dl className="divide-y divide-[#EDF1ED] text-sm">
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-[#4B5E52] font-medium">{copy.fields.englishName}</dt>
                <dd className="sm:col-span-2 text-[#111814] font-medium">
                  {plant.identity.englishName}
                </dd>
              </div>
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-[#4B5E52] font-medium">{copy.fields.bengaliName}</dt>
                <dd className="sm:col-span-2 text-[#111814]">
                  {plant.identity.bengaliName} ({plant.identity.bengaliTransliteration})
                </dd>
              </div>
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-[#4B5E52] font-medium">{copy.fields.scientificName}</dt>
                <dd className="sm:col-span-2 text-[#111814]">
                  <span className="italic font-serif text-base">
                    {plant.identity.scientificName}
                  </span>{' '}
                  <span className="text-[#4B5E52]">{plant.identity.authority}</span>
                </dd>
              </div>
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-[#4B5E52] font-medium">{copy.fields.family}</dt>
                <dd className="sm:col-span-2 text-[#111814]">{plant.identity.family}</dd>
              </div>
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-[#4B5E52] font-medium">{copy.fields.synonyms}</dt>
                <dd className="sm:col-span-2 text-[#37483E] italic font-serif">
                  {plant.identity.synonyms.length > 0
                    ? plant.identity.synonyms.join('; ')
                    : '—'}
                </dd>
              </div>
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-[#4B5E52] font-medium">{copy.fields.regionalNames}</dt>
                <dd className="sm:col-span-2 text-[#37483E]">
                  {plant.identity.regionalNames[lang]}
                </dd>
              </div>
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-[#4B5E52] font-medium">{copy.fields.taxonomicNotes}</dt>
                <dd className="sm:col-span-2 text-[#37483E] leading-relaxed">
                  {plant.identity.taxonomicNotes[lang]}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Main 14-Section Monograph Reading Canvas */}
        <div className="py-10 space-y-12 max-w-4xl">
          {/* B. Introduction */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.B}
            </h2>
            <p className="text-base text-[#26332C] leading-relaxed first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#14532D]">
              {plant.introduction[lang]}
            </p>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* C. Botanical Description */}
          <section className="space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.C}
            </h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 text-sm">
              {[
                [copy.fields.habit, plant.botanicalDescription.habit[lang]],
                [copy.fields.sizeAndForm, plant.botanicalDescription.sizeAndForm[lang]],
                [copy.fields.stem, plant.botanicalDescription.stem[lang]],
                [copy.fields.leaves, plant.botanicalDescription.leaves[lang]],
                [copy.fields.flowers, plant.botanicalDescription.flowers[lang]],
                [copy.fields.fruitsAndSeeds, plant.botanicalDescription.fruitsAndSeeds[lang]],
              ].map(([label, val], i) => (
                <div key={i} className="pb-4 border-b border-[#DCE3DC]">
                  <dt className="text-xs uppercase tracking-wider text-[#4B5E52] font-medium mb-1">
                    {label}
                  </dt>
                  <dd className="text-[#26332C] leading-relaxed">{val}</dd>
                </div>
              ))}
            </dl>
            <div className="pt-2">
              <p className="text-xs uppercase tracking-wider text-[#14532D] font-semibold mb-1">
                {copy.fields.distinguishingFeatures}
              </p>
              <p className="text-sm sm:text-base text-[#26332C] leading-relaxed">
                {plant.botanicalDescription.distinguishingFeatures[lang]}
              </p>
            </div>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* D. Habitat & Geographical Distribution */}
          <section className="space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.D}
            </h2>
            <dl className="space-y-4 text-sm sm:text-base">
              {[
                [copy.fields.nativeRange, plant.habitatAndDistribution.nativeRange[lang]],
                [copy.fields.wildOrCultivated, plant.habitatAndDistribution.wildOrCultivated[lang]],
                [copy.fields.typicalHabitats, plant.habitatAndDistribution.typicalHabitats[lang]],
                [copy.fields.indianDistribution, plant.habitatAndDistribution.indianDistribution[lang]],
                [copy.fields.westBengalRelevance, plant.habitatAndDistribution.westBengalRelevance[lang]],
              ].map(([label, val], i) => (
                <div key={i} className="grid grid-cols-1 sm:grid-cols-4 gap-2 pb-3 border-b border-[#EDF1ED]">
                  <dt className="text-xs uppercase tracking-wider text-[#4B5E52] font-medium pt-1">
                    {label}
                  </dt>
                  <dd className="sm:col-span-3 text-[#26332C] leading-relaxed">{val}</dd>
                </div>
              ))}
            </dl>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* E. Cultivation & Household Gardening */}
          <section className="space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.E}
            </h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 text-sm">
              {[
                [copy.fields.soil, plant.cultivationAndGardening.soil[lang]],
                [copy.fields.sunlight, plant.cultivationAndGardening.sunlight[lang]],
                [copy.fields.water, plant.cultivationAndGardening.water[lang]],
                [copy.fields.propagation, plant.cultivationAndGardening.propagation[lang]],
                [copy.fields.seasonality, plant.cultivationAndGardening.seasonality[lang]],
                [copy.fields.householdSuitability, plant.cultivationAndGardening.householdSuitability[lang]],
              ].map(([label, val], i) => (
                <div key={i} className="pb-4 border-b border-[#DCE3DC]">
                  <dt className="text-xs uppercase tracking-wider text-[#4B5E52] font-medium mb-1">
                    {label}
                  </dt>
                  <dd className="text-[#26332C] leading-relaxed">{val}</dd>
                </div>
              ))}
            </dl>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* F. Parts Traditionally Associated with Use */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.F}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm sm:text-base text-[#26332C]">
              {plant.partsTraditionallyUsed[lang].map((part, i) => (
                <li
                  key={i}
                  className="py-2.5 px-3.5 bg-[#EFF3EF] border border-[#DCE3DC] text-[#111814]"
                >
                  {part}
                </li>
              ))}
            </ul>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* G. Traditional & Cultural Significance */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.G}
            </h2>
            <p className="text-base text-[#26332C] leading-relaxed">
              {plant.traditionalAndCulturalSignificance[lang]}
            </p>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* H. Traditionally Reported Uses */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.H}
            </h2>
            <p className="text-base text-[#26332C] leading-relaxed">
              {plant.traditionallyReportedUses[lang]}
            </p>
            <p className="p-4 bg-[#EFF3EF] border border-[#DCE3DC] text-xs sm:text-sm text-[#37483E] leading-relaxed">
              {copy.traditionalNote}
            </p>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* I. Modern Scientific Research */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.I}
            </h2>
            <p className="text-base text-[#26332C] leading-relaxed">
              {plant.modernScientificResearch[lang]}
            </p>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* J. Evidence Assessment */}
          <section className="space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.J}
            </h2>
            <div className="border border-[#DCE3DC] bg-white divide-y divide-[#EDF1ED]">
              {evidenceRows.map((row) => (
                <div
                  key={row.label}
                  className="px-4 py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <span className="text-[#111814] font-medium">{row.label}</span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                      row.active ? 'text-[#14532D]' : 'text-[#4B5E52]'
                    }`}
                  >
                    {row.active ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copy.evidenceMatrix.supported}</span>
                      </>
                    ) : (
                      <>
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copy.evidenceMatrix.notEstablished}</span>
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-sm sm:text-base text-[#37483E] leading-relaxed">
              {plant.evidenceAssessment.summary[lang]}
            </p>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* K. Safety & Precautions */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.K}
            </h2>
            <div className="p-5 bg-[#FFF9F2] border border-[#E7C9A9] space-y-3">
              <div className="flex items-start gap-2.5 text-[#7C3A10]">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <p className="text-xs sm:text-sm font-medium leading-relaxed">
                  {copy.safetyNotice}
                </p>
              </div>
              <p className="text-sm sm:text-base text-[#26332C] leading-relaxed pt-2 border-t border-[#F0DCC5]">
                {plant.safetyAndPrecautions[lang]}
              </p>
            </div>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* L. Ecological & Conservation Importance */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.L}
            </h2>
            <p className="text-base text-[#26332C] leading-relaxed">
              {plant.ecologicalAndConservation[lang]}
            </p>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* M. Interesting Botanical & Historical Facts */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.M}
            </h2>
            <ul className="space-y-3 text-base text-[#26332C] leading-relaxed list-disc pl-5">
              {plant.interestingFacts[lang].map((fact, idx) => (
                <li key={idx}>{fact}</li>
              ))}
            </ul>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* N. References */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111814]">
              {copy.sections.N}
            </h2>
            <ol className="space-y-3 text-sm list-decimal pl-5">
              {plant.references.map((ref, idx) => (
                <li key={idx} className="text-[#37483E] leading-relaxed">
                  <span className="font-medium text-[#111814]">{ref.title}</span>
                  <span className="mx-1.5 text-[#9EB0A4]">·</span>
                  <span>{ref.source}</span>
                  <span className="mx-1.5 text-[#9EB0A4]">·</span>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#14532D] hover:underline font-medium"
                  >
                    <span>{copy.viewSource}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ol>
          </section>

          <hr className="border-[#DCE3DC]" />

          {/* Digital QR Model Plaque */}
          <SpecimenQRPlaque plant={plant} lang={lang} />
        </div>

        {/* Previous / Next Specimen Navigation */}
        <nav
          aria-label="Specimen pagination"
          className="mt-10 pt-8 border-t border-[#DCE3DC] grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <button
            type="button"
            onClick={() => onSelectPlant(prevPlant.id)}
            className="p-4 border border-[#DCE3DC] bg-white hover:bg-[#EFF3EF] transition-colors text-left cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#4B5E52]">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.previousPlant}</span>
            </span>
            <p className="mt-1.5 font-serif text-xl font-semibold text-[#111814]">
              {prevPlant.accessionNumber} ·{' '}
              {lang === 'en'
                ? prevPlant.identity.englishName
                : prevPlant.identity.bengaliName}
            </p>
            <p className="text-xs italic font-serif text-[#4B5E52]">
              {prevPlant.identity.scientificName}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectPlant(nextPlant.id)}
            className="p-4 border border-[#DCE3DC] bg-white hover:bg-[#EFF3EF] transition-colors text-left sm:text-right cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#4B5E52]">
              <span>{copy.nextPlant}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <p className="mt-1.5 font-serif text-xl font-semibold text-[#111814]">
              {nextPlant.accessionNumber} ·{' '}
              {lang === 'en'
                ? nextPlant.identity.englishName
                : nextPlant.identity.bengaliName}
            </p>
            <p className="text-xs italic font-serif text-[#4B5E52]">
              {nextPlant.identity.scientificName}
            </p>
          </button>
        </nav>
      </div>
    </article>
  );
};

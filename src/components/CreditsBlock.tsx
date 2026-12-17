import React from 'react';
import { Language } from '../types/plant';
import { UI_COPY } from '../data/translations';

interface CreditsBlockProps {
  lang: Language;
  compact?: boolean;
  dark?: boolean;
}

export const CreditsBlock: React.FC<CreditsBlockProps> = ({
  lang,
  compact = false,
  dark = false,
}) => {
  const about = UI_COPY[lang].sections.about;

  const borderClass = dark ? 'border-white/15' : 'border-[#DCE3DC]';
  const labelMuted = dark ? 'text-[#A7BEB0]' : 'text-[#4B5E52]';
  const bodyMuted = dark ? 'text-[#D3DFD7]' : 'text-[#37483E]';
  const titlePrimary = dark ? 'text-white' : 'text-[#111814]';
  const teacherHighlight = dark ? 'text-[#D9B872]' : 'text-[#14532D]';

  return (
    <div className="w-full">
      <div className={`mb-8 pb-6 border-b ${borderClass}`}>
        <p className={`text-xs tracking-widest uppercase mb-2 ${labelMuted}`}>
          {about.institutionLabel}
        </p>
        <p className={`font-serif text-2xl sm:text-3xl font-semibold ${titlePrimary}`}>
          {about.institutionName}
        </p>
        <p className={`text-sm sm:text-base mt-1 ${bodyMuted}`}>
          {about.institutionLocation}
        </p>
        {!compact && (
          <div className={`mt-4 space-y-1.5 text-sm ${bodyMuted}`}>
            <p>
              <span className={`font-medium ${titlePrimary}`}>{about.programLabel}: </span>
              {about.programValue}
            </p>
            <p>
              <span className={`font-medium ${titlePrimary}`}>{about.themeLabel}: </span>
              {about.themeValue}
            </p>
          </div>
        )}
      </div>

      <div>
        <p className={`text-xs tracking-widest uppercase mb-6 ${labelMuted}`}>
          {about.creditsHeading}
        </p>

        {/* Strict Hierarchy: Guide Teacher > Group Leader > Group Member — Names & Roles Only */}
        <div className="space-y-8">
          {/* FIRST: GUIDE TEACHER — Strongest Visual Prominence & Largest Typography */}
          <div className={`pb-6 border-b ${borderClass}`}>
            <p className={`text-xs uppercase tracking-widest font-semibold mb-1.5 ${teacherHighlight}`}>
              {about.roles.teacher}
            </p>
            <h3
              className={`font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight leading-tight ${teacherHighlight}`}
            >
              Dibyendu Dasgupta
            </h3>
          </div>

          {/* SECOND & THIRD: GROUP LEADER (> Group Member) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-baseline">
            {/* SECOND: GROUP LEADER — Slightly smaller than Guide Teacher */}
            <div>
              <p className={`text-xs uppercase tracking-widest font-medium mb-1 ${labelMuted}`}>
                {about.roles.leader}
              </p>
              <h4 className={`font-serif text-2xl sm:text-[1.85rem] font-semibold leading-snug ${titlePrimary}`}>
                Md Tanbir Hoque
              </h4>
            </div>

            {/* THIRD: GROUP MEMBER — Same crisp appearance, slightly smaller than Group Leader */}
            <div>
              <p className={`text-xs uppercase tracking-widest font-medium mb-1 ${labelMuted}`}>
                {about.roles.member}
              </p>
              <h4 className={`font-serif text-xl sm:text-[1.45rem] font-semibold leading-snug ${titlePrimary}`}>
                Pritam Das
              </h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { ExternalLink, Leaf } from 'lucide-react';
import { Language, PlantImage } from '../types/plant';
import { UI_COPY } from '../data/translations';

interface BotanicalImageProps {
  images: PlantImage[];
  alt: string;
  scientificName: string;
  accessionNumber?: string;
  lang: Language;
  aspectClass?: string;
  showAttribution?: boolean;
  selectedIndex?: number;
}

export const BotanicalImage: React.FC<BotanicalImageProps> = ({
  images,
  alt,
  scientificName,
  accessionNumber,
  lang,
  aspectClass = 'aspect-[4/3]',
  showAttribution = true,
  selectedIndex = 0,
}) => {
  const [activeIdx, setActiveIdx] = useState(selectedIndex);
  const [failedAll, setFailedAll] = useState(false);

  useEffect(() => {
    setActiveIdx(selectedIndex);
    setFailedAll(false);
  }, [selectedIndex, scientificName]);

  const currentImage = images[activeIdx] || images[0];
  const copy = UI_COPY[lang].monograph;

  const handleError = () => {
    if (activeIdx + 1 < images.length) {
      setActiveIdx(activeIdx + 1);
    } else {
      setFailedAll(true);
    }
  };

  return (
    <figure className="w-full">
      <div
        className={`relative w-full overflow-hidden bg-[#EFF3EF] border border-[#DCE3DC] ${aspectClass}`}
      >
        {!failedAll && currentImage ? (
          <img
            src={currentImage.url}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={handleError}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F4F7F4] to-[#E5ECE6]">
            <Leaf className="w-8 h-8 text-[#14532D]/60 mb-3" strokeWidth={1.5} />
            {accessionNumber && (
              <span className="font-mono text-xs tracking-widest text-[#4B5E52] mb-1">
                {accessionNumber}
              </span>
            )}
            <p className="font-serif italic text-lg text-[#111814]">{scientificName}</p>
            <p className="text-xs text-[#4B5E52] mt-1 max-w-xs">{alt}</p>
          </div>
        )}
      </div>

      {showAttribution && currentImage && (
        <figcaption className="mt-2.5 text-xs text-[#4B5E52] leading-relaxed">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-[#111814]">
              {copy.artistLabel}: {currentImage.artist}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {copy.licenseLabel}: {currentImage.license}
            </span>
            <span aria-hidden="true">·</span>
            <a
              href={currentImage.pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#14532D] hover:underline focus-visible:outline-2 focus-visible:outline-[#14532D]"
            >
              <span>Wikimedia Commons</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </figcaption>
      )}
    </figure>
  );
};

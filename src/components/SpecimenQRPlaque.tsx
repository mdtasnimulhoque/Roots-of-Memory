import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode } from 'lucide-react';
import { Language, PlantProfile } from '../types/plant';
import { UI_COPY } from '../data/translations';

interface SpecimenQRPlaqueProps {
  plant: PlantProfile;
  lang: Language;
  compact?: boolean;
}

export const SpecimenQRPlaque: React.FC<SpecimenQRPlaqueProps> = ({
  plant,
  lang,
  compact = false,
}) => {
  const [svgDataUrl, setSvgDataUrl] = useState<string>('');
  const [rawSvg, setRawSvg] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const copy = UI_COPY[lang].monograph.qrPlaque;

  const targetUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/#/plant/${plant.id}`
      : `https://vanishing-green-heritage.vercel.app/#/plant/${plant.id}`;

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(targetUrl, {
      type: 'svg',
      margin: 1,
      width: 180,
      color: {
        dark: '#0E241B',
        light: '#FFFFFF',
      },
    })
      .then((svgText) => {
        if (cancelled) return;
        setRawSvg(svgText);
        setSvgDataUrl(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`);
      })
      .catch(() => {
        // Ignore generation error gracefully
      });

    return () => {
      cancelled = true;
    };
  }, [targetUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleDownload = () => {
    if (!rawSvg) return;
    const blob = new Blob([rawSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${plant.id}-qr-plaque.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const displayName =
    lang === 'en' ? plant.identity.englishName : plant.identity.bengaliName;

  return (
    <div
      className={`border border-[#DCE3DC] bg-white ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-7'
      } flex flex-col sm:flex-row items-start sm:items-center gap-6`}
    >
      {/* Matted QR Display Frame */}
      <div className="shrink-0 p-2.5 bg-[#FAFBF9] border border-[#DCE3DC] flex flex-col items-center">
        {svgDataUrl ? (
          <img
            src={svgDataUrl}
            alt={`QR Code linking to ${plant.identity.englishName} monograph`}
            className="w-32 h-32 sm:w-36 sm:h-36 block"
          />
        ) : (
          <div className="w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center bg-[#EFF3EF] text-[#14532D]">
            <QrCode className="w-10 h-10 opacity-50" aria-hidden="true" />
          </div>
        )}
        <span className="mt-1.5 font-mono text-[11px] tracking-wider text-[#14532D] font-semibold">
          {plant.accessionNumber}
        </span>
      </div>

      {/* Exhibition Plaque Info & Actions */}
      <div className="flex-1 space-y-2.5">
        <p className="text-[11px] uppercase tracking-widest text-[#14532D] font-semibold">
          {copy.kicker}
        </p>
        <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#111814] leading-snug">
          {displayName}{' '}
          <span className="font-normal italic text-base text-[#4B5E52]">
            ({plant.identity.scientificName})
          </span>
        </h3>
        <p className="text-xs sm:text-sm text-[#37483E] leading-relaxed">
          {copy.title} — {copy.subtitle}
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownload}
            disabled={!rawSvg}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#14532D] text-white rounded-md hover:bg-[#0F3F22] transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copy.downloadQr}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#EFF3EF] text-[#111814] border border-[#DCE3DC] rounded-md hover:bg-[#E2EBE3] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                <span>{copy.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.copyLink}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

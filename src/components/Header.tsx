import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Language } from '../types/plant';
import { UI_COPY } from '../data/translations';

interface HeaderProps {
  lang: Language;
  onToggleLang: (next: Language) => void;
  currentRoute: string;
  onNavigate: (route: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onToggleLang,
  currentRoute,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const copy = UI_COPY[lang];

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
      } else {
        setScrollProgress(0);
      }
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, [currentRoute]);

  const navItems = [
    { label: copy.nav.exhibition, target: 'exhibition' },
    { label: copy.nav.archive, target: 'archive' },
    { label: copy.nav.science, target: 'science' },
    { label: copy.nav.research, target: 'research' },
    { label: copy.nav.credits, target: 'credits' },
  ];

  const handleNavClick = (target: string) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE3DC]">
      {/* Thin exhibition reading progress hairline */}
      <div
        className="h-[2px] bg-[#14532D] transition-[width] duration-150 ease-out"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('exhibition');
          }}
          className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#111814] whitespace-nowrap shrink-0 truncate max-w-[220px] sm:max-w-none focus-visible:outline-2 focus-visible:outline-[#14532D]"
        >
          {copy.siteTitle}
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium text-[#4B5E52]"
        >
          {navItems.map((item) => {
            const isActive =
              (item.target === 'archive' &&
                (currentRoute === 'archive' || currentRoute.startsWith('plant/'))) ||
              (item.target === 'exhibition' && currentRoute === 'exhibition');

            return (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNavClick(item.target)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                  isActive
                    ? 'text-[#14532D] border-[#14532D]'
                    : 'border-transparent hover:text-[#111814] hover:border-[#DCE3DC]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center border border-[#DCE3DC] bg-[#EFF3EF] p-0.5 rounded-md"
          >
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#4B5E52] hover:text-[#111814]'
              }`}
              aria-pressed={lang === 'en'}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('bn')}
              className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'bn'
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#4B5E52] hover:text-[#111814]'
              }`}
              aria-pressed={lang === 'bn'}
            >
              বাংলা
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#111814] hover:bg-[#EFF3EF] rounded-md cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#DCE3DC] bg-white px-4 py-4 space-y-1"
        >
          {navItems.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleNavClick(item.target)}
              className="w-full text-left px-3 py-3 text-base font-medium text-[#111814] hover:bg-[#EFF3EF] rounded-md transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};

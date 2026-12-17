import React, { useEffect, useState } from 'react';
import { Language } from './types/plant';
import { ALL_PLANTS, getPlantById } from './data/plants';
import { Header } from './components/Header';
import { ExhibitionHero } from './components/ExhibitionHero';
import { EditorialSections } from './components/EditorialSections';
import { ArchiveExplorer } from './components/ArchiveExplorer';
import { PlantMonograph } from './components/PlantMonograph';
import { Footer } from './components/Footer';
import { BotanicalEntrance } from './components/BotanicalEntrance';
import { SpeechProvider } from './context/SpeechContext';
import { BotanicalChatbot } from './components/BotanicalChatbot';

function parseHashRoute(): string {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  return raw || 'exhibition';
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('vgh_lang');
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [route, setRoute] = useState<string>(parseHashRoute);
  const [showIntro, setShowIntro] = useState<boolean>(true);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('vgh_lang', lang);
    } catch {
      // Ignore storage failures
    }
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
  }, [lang]);

  const navigate = (target: string) => {
    // Section shortcuts on the Exhibition page
    const sectionTargets = ['story', 'science', 'research', 'credits'];
    if (sectionTargets.includes(target)) {
      if (route !== 'exhibition') {
        window.location.hash = '#/';
        setRoute('exhibition');
        setTimeout(() => {
          document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    if (target === 'exhibition') {
      window.location.hash = '#/';
      setRoute('exhibition');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    window.location.hash = `#/${target}`;
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activePlant = route.startsWith('plant/')
    ? getPlantById(route.replace('plant/', ''))
    : undefined;

  return (
    <SpeechProvider>
      <div
        className={`min-h-screen flex flex-col bg-[#FAFBF9] text-[#111814] ${
          lang === 'bn' ? 'lang-bn' : ''
        }`}
      >
        {showIntro && (
          <BotanicalEntrance lang={lang} onComplete={() => setShowIntro(false)} />
        )}
        <Header
          lang={lang}
          onToggleLang={setLang}
          currentRoute={route}
          onNavigate={navigate}
        />

        <main className="flex-1">
          {activePlant ? (
            <PlantMonograph
              plant={activePlant}
              allPlants={ALL_PLANTS}
              lang={lang}
              onBackToArchive={() => navigate('archive')}
              onSelectPlant={(id) => navigate(`plant/${id}`)}
            />
          ) : route === 'archive' ? (
            <ArchiveExplorer
              plants={ALL_PLANTS}
              lang={lang}
              onSelectPlant={(id) => navigate(`plant/${id}`)}
            />
          ) : (
            <>
              <ExhibitionHero
                lang={lang}
                onExploreArchive={() => navigate('archive')}
                onScrollToStory={() => navigate('story')}
              />
              <EditorialSections
                lang={lang}
                plants={ALL_PLANTS}
                onOpenArchive={() => navigate('archive')}
                onSelectPlant={(id) => navigate(`plant/${id}`)}
              />
            </>
          )}
        </main>

        <Footer lang={lang} onNavigate={navigate} />

        {!showIntro && <BotanicalChatbot lang={lang} activePlant={activePlant} />}
      </div>
    </SpeechProvider>
  );
}

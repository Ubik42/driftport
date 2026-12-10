import { MotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { GameScreen } from './ui/components/GameScreen';
import { MainMenu } from './ui/components/MainMenu';
import { RulesPage } from './ui/components/RulesPage';
import { SettingsModal } from './ui/components/SettingsModal';
import { Hints } from './ui/components/onboarding/Hints';
import { Tour } from './ui/components/onboarding/Tour';
import { syncPrefsWithGame, usePrefs } from './ui/prefs';
import { useGame } from './ui/store';

syncPrefsWithGame();

export default function App() {
  const screen = useGame((s) => s.screen);
  const hasGame = useGame((s) => !!s.game);
  const reducedMotion = usePrefs((s) => s.reducedMotion);
  useEffect(() => {
    document.title = screen === 'game' ? '浮港议会 · 对局中' : '浮港议会 Driftport';
  }, [screen]);
  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      {screen === 'menu' && <MainMenu />}
      {screen === 'rules' && <RulesPage />}
      {screen === 'game' && hasGame && <GameScreen />}
      {screen === 'game' && hasGame && <Hints />}
      <Tour />
      <SettingsModal />
    </MotionConfig>
  );
}

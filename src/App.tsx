import { GameScreen } from './ui/components/GameScreen';
import { MainMenu } from './ui/components/MainMenu';
import { RulesPage } from './ui/components/RulesPage';
import { SettingsModal } from './ui/components/SettingsModal';
import { useGame } from './ui/store';

export default function App() {
  const screen = useGame((s) => s.screen);
  const hasGame = useGame((s) => !!s.game);
  return (
    <>
      {screen === 'menu' && <MainMenu />}
      {screen === 'rules' && <RulesPage />}
      {screen === 'game' && hasGame && <GameScreen />}
      <SettingsModal />
    </>
  );
}

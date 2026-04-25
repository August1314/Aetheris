import { useState } from 'react';
import GameEngine from './components/GameEngine';
import SetupScreen from './components/SetupScreen';
import { GameState } from './types';

export default function App() {
  const [session, setSession] = useState<{ theme: string; style: string; loadState?: GameState } | null>(null);

  if (!session) {
    return (
      <SetupScreen 
        onStart={(theme, style) => setSession({ theme, style })} 
        onLoad={(state) => setSession({ theme: state.theme, style: state.styleDescriptor, loadState: state })}
      />
    );
  }

  return (
    <GameEngine 
      initialTheme={session.theme} 
      initialStyle={session.style} 
      loadState={session.loadState}
      onExit={() => setSession(null)} 
    />
  );
}

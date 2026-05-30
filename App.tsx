import { useState, useCallback, useEffect } from 'react';
import type { GameState, GameScreen } from '@/types/game';
import { initGameState } from '@/engine/gameEngine';
import GameCanvas from '@/components/GameCanvas';
import HUD from '@/components/HUD';
import MainMenu from '@/components/MainMenu';
import { PauseMenu, GameOverScreen, LevelCompleteScreen, HowToPlayScreen, LeaderboardScreen } from '@/components/GameScreens';
import './App.css';

function App() {
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [unlockedLevel, setUnlockedLevel] = useState(1);

  // Load unlocked level from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('unlocked_level');
    if (saved) {
      setUnlockedLevel(parseInt(saved));
    }
  }, []);

  const startGame = useCallback((level: number) => {
    setCurrentLevel(level);
    const state = initGameState(level);
    setGameState(state);
    setScreen('playing');
  }, []);

  const handleStateChange = useCallback((state: GameState) => {
    setGameState(state);
    if (state.gameStatus === 'won') {
      setTimeout(() => setScreen('levelComplete'), 500);
    } else if (state.gameStatus === 'lost') {
      setTimeout(() => setScreen('gameOver'), 500);
    }
  }, []);

  const handlePause = useCallback(() => {
    if (screen === 'playing') {
      setScreen('paused');
    }
  }, [screen]);

  const handleResume = useCallback(() => {
    setScreen('playing');
  }, []);

  const handleRestart = useCallback(() => {
    startGame(currentLevel);
  }, [currentLevel, startGame]);

  const handleNextLevel = useCallback(() => {
    if (currentLevel < 10) {
      startGame(currentLevel + 1);
    } else {
      setScreen('menu');
    }
  }, [currentLevel, startGame]);

  const handleMenu = useCallback(() => {
    setScreen('menu');
    setGameState(null);
    // Refresh unlocked level
    const saved = localStorage.getItem('unlocked_level');
    if (saved) setUnlockedLevel(parseInt(saved));
  }, []);

  // Keyboard shortcut for pause
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (screen === 'playing') {
          setScreen('paused');
        } else if (screen === 'paused') {
          setScreen('playing');
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [screen]);

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#1A0B2E] relative">
      {/* Main Menu */}
      {screen === 'menu' && (
        <MainMenu
          onPlay={startGame}
          onShowLeaderboard={() => setScreen('leaderboard')}
          onShowHowToPlay={() => setScreen('howToPlay')}
          unlockedLevel={unlockedLevel}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled(!soundEnabled)}
        />
      )}

      {/* Game */}
      {(screen === 'playing' || screen === 'paused') && gameState && (
        <>
          <GameCanvas
            gameState={gameState}
            onStateChange={handleStateChange}
            onPause={handlePause}
          />
          <HUD gameState={gameState} onPause={handlePause} />

          {/* Pause Overlay */}
          {screen === 'paused' && (
            <PauseMenu
              onResume={handleResume}
              onRestart={handleRestart}
              onQuit={handleMenu}
            />
          )}
        </>
      )}

      {/* Game Over */}
      {screen === 'gameOver' && gameState && (
        <>
          <GameCanvas
            gameState={gameState}
            onStateChange={handleStateChange}
            onPause={handlePause}
          />
          <HUD gameState={gameState} onPause={handlePause} />
          <GameOverScreen
            gameState={gameState}
            onRestart={handleRestart}
            onMenu={handleMenu}
          />
        </>
      )}

      {/* Level Complete */}
      {screen === 'levelComplete' && gameState && (
        <>
          <GameCanvas
            gameState={gameState}
            onStateChange={handleStateChange}
            onPause={handlePause}
          />
          <HUD gameState={gameState} onPause={handlePause} />
          <LevelCompleteScreen
            gameState={gameState}
            onNextLevel={handleNextLevel}
            onMenu={handleMenu}
          />
        </>
      )}

      {/* Leaderboard */}
      {screen === 'leaderboard' && (
        <LeaderboardScreen onBack={handleMenu} />
      )}

      {/* How to Play */}
      {screen === 'howToPlay' && (
        <HowToPlayScreen onBack={handleMenu} />
      )}
    </div>
  );
}

export default App;

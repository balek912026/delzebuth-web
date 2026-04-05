import React, { useEffect, useState } from 'react';
import './App.css';
import GameSetup from './components/GameSetup';
import GameBoard from './components/GameBoard';

const APP_STORAGE_KEY = 'delzebuth-app-state-v1';
const DEFAULT_DICE_COLOR = '#FF3B3B';

const enrichPlayer = (player) => ({
  id: player.id,
  name: player.name,
  gender: player.gender,
  diceColor: player.diceColor || DEFAULT_DICE_COLOR,
  diceValue: 0,
  nbGorgeesABoire: 0,
  nbGorgeesADistrib: 0,
  aFaitUn: false,
});

const getInitialAppState = () => {
  try {
    const raw = localStorage.getItem(APP_STORAGE_KEY);
    if (!raw) {
      return {
        gameState: 'setup',
        setupPlayers: [],
      };
    }

    const parsed = JSON.parse(raw);
    const setupPlayers = Array.isArray(parsed.setupPlayers)
      ? parsed.setupPlayers.map(enrichPlayer)
      : [];
    const gameState = parsed.gameState === 'playing' && setupPlayers.length >= 2
      ? 'playing'
      : 'setup';

    return { gameState, setupPlayers };
  } catch (error) {
    return {
      gameState: 'setup',
      setupPlayers: [],
    };
  }
};

function App() {
  const initialState = getInitialAppState();
  const [gameState, setGameState] = useState(initialState.gameState); // 'setup' or 'playing'
  const [setupPlayers, setSetupPlayers] = useState(initialState.setupPlayers);
  const [players, setPlayers] = useState(initialState.setupPlayers);

  useEffect(() => {
    localStorage.setItem(
      APP_STORAGE_KEY,
      JSON.stringify({
        gameState,
        setupPlayers,
      })
    );
  }, [gameState, setupPlayers]);

  const handleStartGame = (selectedPlayers) => {
    const normalizedPlayers = selectedPlayers.map(enrichPlayer);
    setSetupPlayers(normalizedPlayers);
    setPlayers(normalizedPlayers);
    setGameState('playing');
  };

  const handleBackToSetup = (playersFromGame = players) => {
    const normalizedPlayers = (playersFromGame || []).map(enrichPlayer);
    setSetupPlayers(normalizedPlayers);
    setPlayers(normalizedPlayers);
    setGameState('setup');
  };

  return (
    <div className="App">
      {gameState === 'setup' ? (
        <GameSetup onStartGame={handleStartGame} initialPlayers={setupPlayers} />
      ) : (
        <GameBoard players={players} onBackToSetup={handleBackToSetup} />
      )}
    </div>
  );
}

export default App;

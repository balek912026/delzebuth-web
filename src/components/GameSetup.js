import React, { useEffect, useState } from 'react';
import PlayerForm from './PlayerForm';
import PlayerList from './PlayerList';

const DICE_COLORS = ['#FF3B3B', '#FFD700', '#A020F0', '#00B4D8', '#06D6A0', '#F77F00'];

const GameSetup = ({ onStartGame, initialPlayers = [] }) => {
  const [players, setPlayers] = useState(initialPlayers);

  useEffect(() => {
    setPlayers(initialPlayers);
  }, [initialPlayers]);

  const handleAddPlayer = (name, gender) => {
    if (players.length >= 6) {
      alert('Maximum 6 joueurs!');
      return;
    }

    const newPlayer = {
      id: `player-${Date.now()}`,
      name,
      gender,
      diceColor: DICE_COLORS[players.length % DICE_COLORS.length],
      diceValue: 0,
      nbGorgeesABoire: 0,
      nbGorgeesADistrib: 0,
      aFaitUn: false,
    };

    setPlayers([...players, newPlayer]);
  };

  const handleRemovePlayer = (id) => {
    setPlayers(players.filter(p => p.id !== id));
  };

  const handleCyclePlayerColor = (id) => {
    setPlayers((currentPlayers) =>
      currentPlayers.map((player) => {
        if (player.id !== id) {
          return player;
        }

        const index = DICE_COLORS.indexOf(player.diceColor);
        const nextIndex = index >= 0 ? (index + 1) % DICE_COLORS.length : 0;
        return {
          ...player,
          diceColor: DICE_COLORS[nextIndex],
        };
      })
    );
  };

  const handleStartGame = () => {
    if (players.length < 2) {
      alert('Minimum 2 joueurs pour jouer!');
      return;
    }
    onStartGame(players);
  };

  return (
    <div className="screen screen--setup">
      <div className="container-responsive screen-layout">
        <header className="hero fade-in">
          <img className="hero-logo hero-logo-horizontal" src={`${process.env.PUBLIC_URL}/assets/logo-horizontal.png`} alt="Logo Delzebuth" />
          <img className="hero-logo hero-logo-square" src={`${process.env.PUBLIC_URL}/assets/logo-square.png`} alt="Logo Delzebuth" />
          <p className="hero-subtitle">Une interface plus claire pour lancer la partie rapidement.</p>
          <div className="hero-meta">Configuration de la partie</div>
        </header>

        <section className="panel stack-lg fade-in">
          <div className="panel-title-row">
            <h2 className="panel-title">Ajouter un joueur</h2>
          </div>
          <PlayerForm onAddPlayer={handleAddPlayer} />
        </section>

        <section className="panel stack-lg fade-in">
          <div className="panel-title-row">
            <h2 className="panel-title">Joueurs inscrits</h2>
            <span className="badge-count">{players.length}/6</span>
          </div>
          <PlayerList
            players={players}
            onRemovePlayer={handleRemovePlayer}
            onCyclePlayerColor={handleCyclePlayerColor}
          />
        </section>

        <section className="panel stack-lg fade-in">
          <button
            onClick={handleStartGame}
            disabled={players.length < 2}
            className="button button-primary"
          >
            {players.length >= 2 ? 'Démarrer la partie' : 'En attente de joueurs'}
          </button>

          {players.length < 2 && (
            <p className="helper-text">Ajoute au moins 2 joueurs pour commencer.</p>
          )}
        </section>

        <p className="footer-note">Le jeu est prêt une fois les joueurs ajoutés.</p>
      </div>
    </div>
  );
};

export default GameSetup;

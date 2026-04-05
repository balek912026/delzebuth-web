import React from 'react';

const PlayerList = ({ players, onRemovePlayer, onCyclePlayerColor }) => {
  if (players.length === 0) {
    return (
      <div className="empty-state">
        <p>Aucun joueur ajouté pour le moment.</p>
      </div>
    );
  }

  return (
    <div className="players-grid">
      {players.map((player, idx) => (
        <div
          key={player.id}
          className="player-card fade-in"
          style={{ animationDelay: `${idx * 0.1}s` }}
        >
          <div className="player-row">
            <h4 className="player-name">{player.name}</h4>
            <span>
              {player.gender === 'male' ? '♂️' : player.gender === 'female' ? '♀️' : '⚲'}
            </span>
          </div>
          <p className="player-gender">
            {player.gender === 'male' ? 'Homme' : player.gender === 'female' ? 'Femme' : 'Neutre'}
          </p>
          <div className="player-color-row">
            <span className="player-color-dot" style={{ backgroundColor: player.diceColor || '#FF3B3B' }} />
            <button
              type="button"
              className="player-color-btn"
              onClick={() => onCyclePlayerColor && onCyclePlayerColor(player.id)}
              aria-label={`Changer la couleur de dé pour ${player.name}`}
            >
              ↻
            </button>
          </div>
          <button
            onClick={() => onRemovePlayer(player.id)}
            className="button button-secondary"
          >
            Retirer
          </button>
        </div>
      ))}
    </div>
  );
};

export default PlayerList;

import React, { useEffect, useMemo, useState } from 'react';
import { getGameResult, rollAllDice } from '../types/game';
import Dice from './Dice';
import RollButton from './RollButton';
import ResultsDisplay from './ResultsDisplay';

const GAME_PROGRESS_KEY = 'delzebuth-game-progress-v1';
const GAME_RULES = [
  'Le plus petit chiffre perd sauf 1.',
  'Si un joueur fait 1, il relance et boit le nombre de gorgées indiqué sur le dé. Si d\'autres joueurs ont fait ce même chiffre lors de leur premier lancé, ils boivent également ce nombre de gorgées.',
  'Si tout le monde fait le même chiffre sauf une personne, cette dernière boit un nombre de gorgées équivalent au chiffre des autres joueurs.',
  'S\'il y a une suite parfaite sans doublons, tout le monde boit une gorgée.',
  'Si un joueur fait 6, il doit dire « qui veut mon six ? ». Si quelqu\'un se dévoue il boit une gorgée, sinon le joueur qui a fait 6 distribue une gorgée à la personne de son choix.',
  'Avant de lancer son dé, le joueur doit dire « top à la vachette ! » ou « top à la vaben ! ». Si quelqu\'un lance avant, il boit une gorgée.',
  'Si Antoine fait 6, Marine boit une gorgée.',
  'Si un joueur fait tomber son dé, il boit 5 gorgées.',
  'Si un joueur triche, il boit son verre cul sec.',
  'Si un joueur lance son dé, dit « top à la vachette ! » ou « top à la vaben ! », avant qu\'un joueur ait fini de boire ses gorgées ou de faire son verre, il boit une gorgée.',
  'Si tu perds avec la règle numéro 1, avec un chiffre supérieur ou égal à 4, tu bois deux gorgées.',
  'Si tout le monde fait le même chiffre, tout le monde boit le nombre de gorgées indiqué sur le dé.',
  'Les pauses clopes, roulages et toilettes sont acceptées. Les autres pauses non, sauf accord de tous les joueurs.',
  'Pour quitter une partie, il faut finir son verre ou poser ses couilles sur la table. Les filles impressionnent nous.',
];

const enrichPlayer = (player) => ({
  ...player,
  diceValue: Number(player.diceValue || 0),
  nbGorgeesABoire: Number(player.nbGorgeesABoire || 0),
  nbGorgeesADistrib: Number(player.nbGorgeesADistrib || 0),
  aFaitUn: Boolean(player.aFaitUn),
  hasAbandoned: Boolean(player.hasAbandoned),
  sixGivenBy: Array.isArray(player.sixGivenBy) ? player.sixGivenBy : [],
});

const createFreshBoardState = (initialPlayers) => {
  const players = initialPlayers.map((player) =>
    enrichPlayer({
      ...player,
      hasAbandoned: false,
      diceValue: 0,
      nbGorgeesABoire: 0,
      nbGorgeesADistrib: 0,
      aFaitUn: false,
      sixGivenBy: [],
    })
  );

  return {
    players,
    totalByPlayer: initialPlayers.reduce((acc, player) => {
      acc[player.id] = 0;
      return acc;
    }, {}),
    showResults: false,
    round: 1,
    roundRule: null,
  };
};

const loadBoardState = (initialPlayers) => {
  const fresh = createFreshBoardState(initialPlayers);

  try {
    const raw = localStorage.getItem(GAME_PROGRESS_KEY);
    if (!raw) {
      return fresh;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.players)) {
      return fresh;
    }

    const sameRoster =
      parsed.players.length === initialPlayers.length &&
      parsed.players.every((savedPlayer) =>
        initialPlayers.some((initialPlayer) => initialPlayer.id === savedPlayer.id)
      );

    if (!sameRoster) {
      return fresh;
    }

    return {
      players: parsed.players.map(enrichPlayer),
      totalByPlayer: parsed.totalByPlayer || fresh.totalByPlayer,
      showResults: Boolean(parsed.showResults),
      round: Number(parsed.round || 1),
      roundRule: parsed.roundRule || null,
    };
  } catch (error) {
    return fresh;
  }
};

const GameBoard = ({ players: initialPlayers, onBackToSetup }) => {
  const initialBoardState = useMemo(() => loadBoardState(initialPlayers), [initialPlayers]);

  const [players, setPlayers] = useState(initialBoardState.players);
  const [totalByPlayer, setTotalByPlayer] = useState(initialBoardState.totalByPlayer);
  const [isRolling, setIsRolling] = useState(false);
  const [showResults, setShowResults] = useState(initialBoardState.showResults);
  const [round, setRound] = useState(initialBoardState.round);
  const [roundRule, setRoundRule] = useState(initialBoardState.roundRule);
  const [showRulesPopup, setShowRulesPopup] = useState(
    initialBoardState.round <= 1 && !initialBoardState.showResults
  );

  useEffect(() => {
    localStorage.setItem(
      GAME_PROGRESS_KEY,
      JSON.stringify({
        players,
        totalByPlayer,
        showResults,
        round,
        roundRule,
      })
    );
  }, [players, totalByPlayer, showResults, round, roundRule]);

  const activePlayers = players.filter((player) => !player.hasAbandoned);

  const handleRoll = async () => {
    if (activePlayers.length === 0) {
      return;
    }

    setIsRolling(true);
    setShowResults(false);

    // Simuler l'animation du lancer
    await new Promise(resolve => setTimeout(resolve, 1500));

    const { players: rolledPlayers, rule } = rollAllDice(activePlayers);
    const rolledMap = new Map(rolledPlayers.map((player) => [player.id, player]));

    const mergedPlayers = players.map((player) => {
      if (player.hasAbandoned) {
        return {
          ...player,
          nbGorgeesABoire: 0,
          nbGorgeesADistrib: 0,
          aFaitUn: false,
          sixGivenBy: [],
        };
      }

      const rolledPlayer = rolledMap.get(player.id);
      if (!rolledPlayer) {
        return player;
      }

      return {
        ...rolledPlayer,
        sixGivenBy: [],
      };
    });

    setPlayers(mergedPlayers);
    setRoundRule(rule);
    setTotalByPlayer((previous) => {
      const updated = { ...previous };
      rolledPlayers.forEach((player) => {
        updated[player.id] = (updated[player.id] || 0) + (player.nbGorgeesABoire || 0);
      });
      return updated;
    });
    setIsRolling(false);
    setShowResults(true);
    setRound((current) => current + 1);
  };

  const handleAbandon = (playerId) => {
    setPlayers((currentPlayers) =>
      currentPlayers.map((player) => {
        if (player.id !== playerId || player.hasAbandoned) {
          return player;
        }

        return {
          ...player,
          hasAbandoned: true,
          nbGorgeesABoire: 0,
          nbGorgeesADistrib: 0,
          aFaitUn: false,
          sixGivenBy: [],
        };
      })
    );
  };

  const handleApplySixDistribution = (distributionMap) => {
    if (!distributionMap || typeof distributionMap !== 'object') {
      return;
    }

    const bonusByTarget = {};
    const giverByTarget = {};

    players.forEach((player) => {
      if (player.hasAbandoned) {
        return;
      }

      const distrib = Number(player.nbGorgeesADistrib || 0);
      if (distrib <= 0) {
        return;
      }

      const targetId = distributionMap[player.id];
      if (!targetId) {
        return;
      }

      bonusByTarget[targetId] = (bonusByTarget[targetId] || 0) + distrib;
      giverByTarget[targetId] = [...(giverByTarget[targetId] || []), player.name];
    });

    if (Object.keys(bonusByTarget).length === 0) {
      return;
    }

    setPlayers((currentPlayers) =>
      currentPlayers.map((player) => {
        const bonus = bonusByTarget[player.id] || 0;
        if (!bonus) {
          return player;
        }

        return {
          ...player,
          nbGorgeesABoire: (player.nbGorgeesABoire || 0) + bonus,
          sixGivenBy: [...(player.sixGivenBy || []), ...(giverByTarget[player.id] || [])],
        };
      })
    );

    setTotalByPlayer((previous) => {
      const updated = { ...previous };
      Object.entries(bonusByTarget).forEach(([targetId, bonus]) => {
        updated[targetId] = (updated[targetId] || 0) + bonus;
      });
      return updated;
    });
  };

  const handleNewGame = () => {
    localStorage.removeItem(GAME_PROGRESS_KEY);
    onBackToSetup(players);
  };

  return (
    <div className="screen screen--board">
      <div className="container-responsive screen-layout">
        <header className="hero fade-in">
          <img className="hero-logo hero-logo-horizontal" src={`${process.env.PUBLIC_URL}/assets/logo-horizontal.png`} alt="Logo Delzebuth" />
          <img className="hero-logo hero-logo-square" src={`${process.env.PUBLIC_URL}/assets/logo-square.png`} alt="Logo Delzebuth" />
          <p className="hero-subtitle">Manche {round} - {activePlayers.length} joueur{activePlayers.length > 1 ? 's' : ''} en jeu</p>
          <div className="hero-actions">
            <div className="hero-meta">Tour actif</div>
            <button type="button" className="rules-btn" onClick={() => setShowRulesPopup(true)}>
              <span className="rules-btn-icon" aria-hidden="true">📖</span>
              <span>Règles</span>
            </button>
          </div>
        </header>

        <section className="panel stack-lg fade-in">
          <div className="panel-title-row">
            <h2 className="panel-title">Lancers des dés</h2>
          </div>
          <div className="dice-grid">
            {activePlayers.map((player) => (
              <Dice
                key={player.id}
                playerName={player.name}
                value={player.diceValue}
                color={player.diceColor}
                isRolling={isRolling}
              />
            ))}
          </div>
        </section>

        <section className="panel fade-in">
          <div className="controls-row">
            <RollButton
              onClick={handleRoll}
              disabled={activePlayers.length === 0}
              isRolling={isRolling}
            />
            <button
              onClick={handleNewGame}
              className="button button-secondary"
              disabled={isRolling}
            >
              Nouvelle partie
            </button>
          </div>
        </section>

        <ResultsDisplay
          players={activePlayers}
          show={showResults}
          roundRule={roundRule}
          ruleMessage={getGameResult(activePlayers, roundRule)}
          onApplySixDistribution={handleApplySixDistribution}
        />

        <section className="panel stack-lg fade-in">
          <div className="panel-title-row">
            <h2 className="panel-title">Total des gorgées depuis le début</h2>
          </div>
          <div className="stats-table-wrap">
            <table className="stats-table">
              <thead>
                <tr>
                  <th>Joueur</th>
                  <th>Genre</th>
                  <th>Total gorgées</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {players
                  .slice()
                  .sort((a, b) => (totalByPlayer[b.id] || 0) - (totalByPlayer[a.id] || 0))
                  .map((player) => (
                    <tr key={player.id}>
                      <td>
                        <span className={player.hasAbandoned ? 'player-name-strike' : ''}>{player.name}</span>
                      </td>
                      <td>{player.gender === 'male' ? 'Homme' : player.gender === 'female' ? 'Femme' : 'Neutre'}</td>
                      <td>{totalByPlayer[player.id] || 0}</td>
                      <td>
                        <button
                          className="table-action-btn"
                          onClick={() => handleAbandon(player.id)}
                          disabled={player.hasAbandoned || isRolling}
                        >
                          {player.gender === 'male' ? 'Poser ses couilles' : 'Impressionner le groupe'}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>

        <p className="footer-note">Jouez et buvez avec modération.</p>
      </div>

      {showRulesPopup && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card rules-modal-card">
            <h3 className="panel-title">Règles du Delzebuth</h3>
            <ol className="rules-list">
              {GAME_RULES.map((rule, index) => (
                <li key={`rule-${index}`}>{rule}</li>
              ))}
            </ol>
            <button type="button" className="button button-primary" onClick={() => setShowRulesPopup(false)}>
              J'ai compris
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameBoard;

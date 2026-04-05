import React, { useState, useEffect, useRef } from 'react';

const ResultsDisplay = ({ players, show, roundRule, ruleMessage, onApplySixDistribution }) => {
  const [animate, setAnimate] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [distributionTargets, setDistributionTargets] = useState({});
  const [distributionApplied, setDistributionApplied] = useState(false);
  const previousShowRef = useRef(false);

  useEffect(() => {
    if (show && !previousShowRef.current) {
      setAnimate(true);
      setShowPopup(true);

      const defaults = {};
      players
        .filter((player) => (player.nbGorgeesADistrib || 0) > 0)
        .forEach((player) => {
          defaults[player.id] = player.id;
        });
      setDistributionTargets(defaults);
      setDistributionApplied(false);
    }

    previousShowRef.current = show;
  }, [show, players]);

  if (!show) return null;

  const totalGorgees = players.reduce((sum, p) => sum + (p.nbGorgeesABoire || 0), 0);
  const maxDrink = Math.max(...players.map((p) => p.nbGorgeesABoire || 0));
  const playersWithMax = players.filter((p) => (p.nbGorgeesABoire || 0) === maxDrink && maxDrink > 0);
  const playersWhoDistribute = players.filter((p) => (p.nbGorgeesADistrib || 0) > 0);
  const playersWhoDrink = players.filter((p) => (p.nbGorgeesABoire || 0) > 0);
  const normalLosingValue =
    roundRule === 'normal'
      ? players
          .map((player) => player.diceValue)
          .filter((value) => value > 1)
          .reduce((min, value) => Math.min(min, value), Infinity)
      : null;
  const hasNormalLosingValue = Number.isFinite(normalLosingValue);
  const distributionBlockedByRule =
    roundRule === 'tousLesMeme' ||
    roundRule === 'tousLesMemeSaufUn' ||
    roundRule === 'suiteParfaite';
  const mustValidateDistribution =
    playersWhoDistribute.length > 0 &&
    !distributionBlockedByRule &&
    !distributionApplied;

  const getPlayerReason = (player) => {
    const receivedFromSix = Array.isArray(player.sixGivenBy) && player.sixGivenBy.length > 0;

    if (player.specialAntoineMarine) {
      return 'Règle spéciale: Antoine a fait 6, Marine boit.';
    }

    if (roundRule === 'defaiteAlea' && player.diceValue === 0 && (player.nbGorgeesABoire || 0) === 5) {
      return 'Défaite aléa: un dé est tombé de la table';
    }

    if (player.aFaitUn) {
      return `A fait 1 puis relance sur ${player.diceValue}`;
    }

    if (roundRule === 'tousLesMeme') {
      return 'Tous les dés sont identiques';
    }

    if (roundRule === 'tousLesMemeSaufUn') {
      return 'Tous les mêmes sauf un';
    }

    if (roundRule === 'suiteParfaite') {
      return 'Suite parfaite';
    }

    if (Array.isArray(player.oneTriggeredBy) && player.oneTriggeredBy.length > 0 && !player.aFaitUn) {
      return `Emporté dans sa chute par ${player.oneTriggeredBy.map((name) => `'${name}'`).join(', ')}`;
    }

    if (roundRule === 'normal' && hasNormalLosingValue) {
      const isNormalLoser = player.diceValue === normalLosingValue && player.diceValue > 1;
      if (isNormalLoser) {
        return `Règle normale: chiffre perdant ${normalLosingValue}`;
      }

      if (receivedFromSix) {
        return 'Gorgées reçues via un 6';
      }
    }

    return 'Règles normales appliquées';
  };

  const handleApplyDistribution = () => {
    if (distributionApplied) {
      return;
    }

    if (distributionBlockedByRule) {
      return;
    }

    if (onApplySixDistribution) {
      onApplySixDistribution(distributionTargets);
    }
    setDistributionApplied(true);
  };

  const getDotPositions = (num) => {
    const dotPositions = {
      1: ['center'],
      2: ['top-left', 'bottom-right'],
      3: ['top-left', 'center', 'bottom-right'],
      4: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
      5: ['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right'],
      6: ['top-left', 'top-right', 'middle-left', 'middle-right', 'bottom-left', 'bottom-right'],
    };
    return dotPositions[num] || [];
  };

  return (
    <>
      <section className="panel results-shell fade-in">
        <div className="panel-title-row">
          <h2 className="panel-title">Résultats de la manche</h2>
        </div>

        {ruleMessage && (
          <div className="highlight-block">
            <p className="highlight-title">Règle appliquée</p>
            <p className="highlight-main">{ruleMessage}</p>
            {roundRule && <p>Code: {roundRule}</p>}
          </div>
        )}

        <div className={animate ? 'fade-in' : ''}>
          <div className="results-grid">
            {players.map((player, idx) => (
              <div
                key={player.id}
                className={`result-card ${(player.nbGorgeesABoire || 0) === maxDrink && maxDrink > 0 ? 'top' : ''}`}
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <p className="result-player">{player.name}</p>
                <p className="result-value">{player.nbGorgeesABoire || 0}</p>
                <p>gorgées à boire</p>
                {(player.nbGorgeesADistrib || 0) > 0 && <p>+{player.nbGorgeesADistrib} gorgées à distribuer</p>}
                {player.aFaitUn && <p>A fait un (relance)</p>}
              </div>
            ))}
          </div>
        </div>

        <div className={animate ? 'fade-in' : ''}>
          {playersWithMax.length === 1 ? (
            <div className="highlight-block">
              <p className="highlight-title">Malus</p>
              <p className="highlight-main">{playersWithMax[0].name} - {maxDrink} gorgées à boire</p>
            </div>
          ) : playersWithMax.length > 1 ? (
            <div className="highlight-block">
              <p className="highlight-title">Double malus</p>
              <p className="highlight-main">{playersWithMax.map((p) => p.name).join(' & ')} - {maxDrink} gorgées chacun</p>
            </div>
          ) : (
            <div className="highlight-block">
              <p className="highlight-title">Aucun malus majeur</p>
              <p className="highlight-main">La manche est plutôt équilibrée.</p>
            </div>
          )}
        </div>

        {playersWhoDistribute.length > 0 && (
          <div className="highlight-block">
            <p className="highlight-title">Distribution (dé = 6)</p>
            <p className="highlight-main">
              {playersWhoDistribute.map((player) => player.name).join(', ')} distribue{playersWhoDistribute.length > 1 ? 'nt' : ''} 2 gorgées.
            </p>
          </div>
        )}

        <div className="total-block">
          <p className="total-label">Total de la manche</p>
          <p className="total-value">{totalGorgees}</p>
          <p>gorgées</p>
        </div>
      </section>

      {showPopup && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h3 className="panel-title">Gorgées à boire</h3>
            <p className="helper-text modal-rule">{ruleMessage}</p>
            {roundRule === 'normal' && hasNormalLosingValue && (
              <p className="helper-text modal-rule">Chiffre perdant de cette manche : {normalLosingValue}</p>
            )}

            <div className="mini-dice-summary">
              <p className="highlight-title">Résultats des dés</p>
              <div className="mini-dice-grid">
                {players.map((player) => {
                  const initialValue = Number(player.initialDiceValue || player.diceValue || 0);
                  const rerollValue = Number(player.rerollDiceValue || 0);
                  const firstDots = getDotPositions(initialValue);
                  const secondDots = getDotPositions(rerollValue);

                  return (
                    <div key={`mini-${player.id}`} className="mini-dice-player">
                      <span className="mini-dice-name">{player.name}</span>

                      <div className="mini-dice-box">
                        {firstDots.map((pos, i) => (
                          <span
                            key={`first-${player.id}-${i}`}
                            className={`mini-dice-pip pip-${pos}`}
                            style={{ background: player.diceColor || '#FF3B3B' }}
                          />
                        ))}
                      </div>

                      {player.aFaitUn && rerollValue > 0 && (
                        <div className="mini-dice-box mini-dice-box-reroll">
                          {secondDots.map((pos, i) => (
                            <span
                              key={`second-${player.id}-${i}`}
                              className={`mini-dice-pip pip-${pos}`}
                              style={{ background: player.diceColor || '#FF3B3B' }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {playersWhoDistribute.length > 0 && !distributionApplied && (
              <div className="modal-distribution">
                <p className="highlight-title">Distribution des 6 (+2 gorgées)</p>
                {distributionBlockedByRule ? (
                  <p className="helper-text">La distribution ne s'applique pas sur cette règle gagnante.</p>
                ) : (
                  <>
                    {playersWhoDistribute.map((distributor) => (
                      <div key={distributor.id} className="modal-distribution-line">
                        <span>{distributor.name} donne 2 gorgées à :</span>
                        <select
                          className="modal-select"
                          value={distributionTargets[distributor.id] || distributor.id}
                          onChange={(event) =>
                            setDistributionTargets((current) => ({
                              ...current,
                              [distributor.id]: event.target.value,
                            }))
                          }
                        >
                          {players.map((targetPlayer) => (
                            <option key={targetPlayer.id} value={targetPlayer.id}>
                              {targetPlayer.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}

                    <button className="button button-soft" onClick={handleApplyDistribution}>
                      Qui veut mon six ?
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="modal-list">
              {playersWhoDrink.length > 0 ? (
                playersWhoDrink
                  .sort((a, b) => (b.nbGorgeesABoire || 0) - (a.nbGorgeesABoire || 0))
                  .map((player) => (
                    <div key={player.id} className="modal-line">
                      <div>
                        <strong>{player.name}</strong>
                        <p>{getPlayerReason(player)}</p>
                        {Array.isArray(player.sixGivenBy) && player.sixGivenBy.length > 0 && (
                          <p>
                            Gorgées données par le 6 de {player.sixGivenBy.map((name) => `'${name}'`).join(', ')}
                          </p>
                        )}
                      </div>
                      <span className="modal-value">{player.nbGorgeesABoire || 0}</span>
                    </div>
                  ))
              ) : (
                <p className="helper-text">Personne ne boit sur cette manche.</p>
              )}
            </div>

            <button
              className="button button-primary"
              onClick={() => setShowPopup(false)}
              disabled={mustValidateDistribution}
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ResultsDisplay;

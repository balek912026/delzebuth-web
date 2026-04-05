import React from 'react';

const Dice = ({ value, isRolling, playerName, color = '#FF3B3B' }) => {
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

  const dots = getDotPositions(value);
  return (
    <div className="dice-card">
      <h3 className="dice-name">{playerName}</h3>

      <div className={`dice-box ${isRolling ? 'dice-roll' : ''}`}>
        {dots.map((pos, i) => (
          <div
            key={i}
            className={`dice-pip pip-${pos}`}
            style={{ background: color }}
          />
        ))}
      </div>

      {!isRolling && (
        <div className="dice-value" style={{ color }}>{value}</div>
      )}
    </div>
  );
};

export default Dice;

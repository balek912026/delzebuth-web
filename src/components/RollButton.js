import React from 'react';

const RollButton = ({ disabled, onClick, isRolling }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isRolling}
      className={`button ${isRolling ? 'button-soft' : 'button-primary'}`}
    >
      {isRolling ? 'Lancer en cours...' : 'Top à la vachette'}
    </button>
  );
};

export default RollButton;

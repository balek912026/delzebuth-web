import React, { useState } from 'react';

const PlayerForm = ({ onAddPlayer }) => {
  const [name, setName] = useState('');
  const [gender, setGender] = useState('neutral');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      onAddPlayer(name.trim(), gender);
      setName('');
      setGender('neutral');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-grid">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nom du joueur..."
          className="input-field"
        />
      </div>

      <div className="form-grid">
        <label className="field-label">Choisir le genre</label>
        <div className="choice-grid">
          {['male', 'female', 'neutral'].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              className={`choice-btn ${gender === g ? 'active' : ''}`}
            >
              <span className="choice-emoji">{g === 'male' ? '♂️' : g === 'female' ? '♀️' : '⚲'}</span>
              <span className="block mt-1">{g === 'male' ? 'Homme' : g === 'female' ? 'Femme' : 'Neutre'}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={!name.trim()}
        className="button button-soft"
      >
        Ajouter le joueur
      </button>
    </form>
  );
};

export default PlayerForm;

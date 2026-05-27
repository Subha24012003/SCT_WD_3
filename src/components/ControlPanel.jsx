// components/ControlPanel.jsx - Game controls
import React from 'react';
import styles from '../styles/ControlPanel.module.css';

export default function ControlPanel({
  algorithm,
  setAlgorithm,
  onSolve,
  onHint,
  onReset,
  onClear,
  onNewGame,
  onChangeDifficulty,
  solving,
  disabled,
  difficulty
}) {
  return (
    <div className={styles.controlPanel}>
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Game</h3>

        <div className={styles.buttonGroup}>
          <button
            onClick={onNewGame}
            disabled={solving}
            className={styles.button}
          >
            ➕ New Game
          </button>
          <button
            onClick={onReset}
            disabled={solving || disabled}
            className={styles.button}
          >
            🔄 Reset
          </button>
          <button
            onClick={onClear}
            disabled={solving || disabled}
            className={styles.button}
          >
            🗑️ Clear
          </button>
        </div>

        <div className={styles.difficultySelector}>
          <label className={styles.label}>Difficulty</label>
          <div className={styles.difficultyButtons}>
            {['easy', 'medium', 'hard'].map((diff) => (
              <button
                key={diff}
                onClick={() => onChangeDifficulty(diff)}
                className={`${styles.diffButton} ${
                  difficulty === diff ? styles.diffButtonActive : ''
                }`}
                disabled={solving}
              >
                {diff.charAt(0).toUpperCase() + diff.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Solver</h3>

        <div className={styles.algorithmSelector}>
          <label className={styles.label}>Algorithm</label>
          <select
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value)}
            disabled={solving || disabled}
            className={styles.select}
          >
            <option value="constraint">Constraint Propagation (Fast)</option>
            <option value="backtrack">Backtracking (Simple)</option>
          </select>
        </div>

        <div className={styles.buttonGroup}>
          <button
            onClick={onSolve}
            disabled={solving || disabled}
            className={`${styles.button} ${styles.solveButton}`}
          >
            {solving ? '⚙️ Solving...' : '✨ Solve'}
          </button>
          <button
            onClick={onHint}
            disabled={solving || disabled}
            className={styles.button}
          >
            💡 Hint
          </button>
        </div>
      </div>

      <div className={styles.infoBox}>
        <p className={styles.infoText}>
          <strong>Constraint Propagation:</strong> 100-1000x faster
        </p>
        <p className={styles.infoText}>
          <strong>Backtracking:</strong> Simpler algorithm
        </p>
      </div>
    </div>
  );
}


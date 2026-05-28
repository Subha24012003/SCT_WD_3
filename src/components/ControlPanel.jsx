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
  onManualMode,
  manualMode,
  solving,
  disabled,
  difficulty
}) {
  return (
    <div className={styles.controlPanel}>
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>
          Game
        </h3>

        <div className={styles.buttonGroup}>
          <button
            onClick={onManualMode}
            className={styles.button}
          >
            {manualMode
              ? '🎲 Puzzle Mode'
              : '✍️ Manual Mode'}
          </button>

          <button
            onClick={onNewGame}
            disabled={solving || manualMode}
            className={styles.button}
          >
            ➕ New Game
          </button>

          <button
            onClick={onReset}
            disabled={solving}
            className={styles.button}
          >
            🔄 Reset
          </button>

          <button
            onClick={onClear}
            disabled={solving}
            className={styles.button}
          >
            🗑️ Clear
          </button>
        </div>

        <div className={styles.difficultySelector}>
          <label className={styles.label}>
            Difficulty
          </label>

          <div className={styles.difficultyButtons}>
            {['easy', 'medium', 'hard'].map(
              (diff) => (
                <button
                  key={diff}
                  onClick={() =>
                    onChangeDifficulty(diff)
                  }
                  className={`${styles.diffButton} ${
                    difficulty === diff
                      ? styles.diffButtonActive
                      : ''
                  }`}
                >
                  {diff}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>
          AI Solver
        </h3>

        <select
          value={algorithm}
          onChange={(e) =>
            setAlgorithm(e.target.value)
          }
          className={styles.select}
        >
          <option value="constraint">
            Constraint Propagation
          </option>

          <option value="backtrack">
            Backtracking
          </option>
        </select>

        <div className={styles.buttonGroup}>
          <button
            onClick={onSolve}
            disabled={solving || disabled}
            className={`${styles.button} ${styles.solveButton}`}
          >
            {solving
              ? '⚙️ Solving...'
              : '🧠 AI Solve'}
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
    </div>
  );
}
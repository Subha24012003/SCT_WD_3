'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import SudokuGrid from './SudokuGrid';
import ControlPanel from './ControlPanel';
import styles from '../styles/SudokuGame.module.css';

export default function SudokuGame() {
  const [grid, setGrid] = useState(Array(81).fill(0));
  const [originalGrid, setOriginalGrid] = useState(Array(81).fill(0));
  const [solution, setSolution] = useState(null);
  const [solving, setSolving] = useState(false);
  const [algorithm, setAlgorithm] = useState('constraint');
  const [stats, setStats] = useState(null);
  const [gameState, setGameState] = useState('playing');
  const [hints, setHints] = useState(3);
  const [difficulty, setDifficulty] = useState('medium');
  const [timer, setTimer] = useState(0);

  const timerRef = useRef(null);

  // Timer
  useEffect(() => {
    if (gameState === 'playing') {
      timerRef.current = setInterval(() => {
        setTimer((t) => t + 1);
      }, 1000);
    }

    return () => clearInterval(timerRef.current);
  }, [gameState]);

  // Load puzzle
  const loadNewPuzzle = useCallback(async () => {
    try {
      const response = await axios.get('/api/sudoku/generate', {
        params: { difficulty }
      });

      setGrid(response.data.grid);
      setOriginalGrid(response.data.grid);
      setSolution(null);
      setGameState('playing');
      setTimer(0);
      setHints(3);
      setStats(null);
    } catch (error) {
      console.error('Failed to load puzzle:', error);
    }
  }, [difficulty]);

  // Handle input
  const handleCellChange = (index, value) => {
    const num = parseInt(value) || 0;

    if (originalGrid[index] === 0 && num >= 0 && num <= 9) {
      const newGrid = [...grid];
      newGrid[index] = num;
      setGrid(newGrid);

      if (isComplete(newGrid)) {
        checkSolution(newGrid);
      }
    }
  };

  // Check completion
  const isComplete = (g) => !g.includes(0);

  // Validate solution
  const checkSolution = async (g) => {
    try {
      const response = await axios.post('/api/sudoku/validate', {
        grid: g
      });

      if (response.data.valid) {
        setGameState('won');
      } else {
        alert('Solution contains errors');
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Solve puzzle
  const handleSolve = async () => {
    setSolving(true);

    try {
      const response = await axios.post('/api/sudoku/solve', {
        grid,
        algorithm
      });

      setSolution(response.data.grid);
      setStats(response.data.stats);
      setGameState('won');
    } catch (error) {
      console.error(error);
    } finally {
      setSolving(false);
    }
  };

  // Hint
  const handleHint = async () => {
    if (hints <= 0) {
      alert('No hints remaining');
      return;
    }

    try {
      const response = await axios.post('/api/sudoku/hint', {
        grid
      });

      const { position, value } = response.data;

      const newGrid = [...grid];
      newGrid[position.row * 9 + position.col] = value;

      setGrid(newGrid);
      setHints((h) => h - 1);
    } catch (error) {
      console.error(error);
    }
  };

  // Reset board
  const handleReset = () => {
    setGrid([...originalGrid]);
    setSolution(null);
    setGameState('playing');
    setTimer(0);
    setHints(3);
  };

  // Clear board
  const handleClear = () => {
    const cleared = originalGrid.map((val) => (val !== 0 ? val : 0));
    setGrid(cleared);
    setGameState('playing');
  };

  // Format timer
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  return (
    <div className={styles.gameContainer}>

      {/* HEADER */}
      <header className={styles.header}>
        <h1 className={styles.title}>
          🎮 Sudoku Master
        </h1>

        <p className={styles.subtitle}>
          Solve puzzles with AI-powered solver
        </p>
      </header>

      {/* MAIN LAYOUT */}
      <main className={styles.mainContent}>

        {/* LEFT SIDE - GRID */}
        <div className={styles.gridWrapper}>
          <SudokuGrid
            grid={solution || grid}
            originalGrid={originalGrid}
            onCellChange={handleCellChange}
            disabled={gameState !== 'playing' || solving}
          />
        </div>

        {/* RIGHT SIDE - CONTROLS */}
        <aside className={styles.sidebar}>

          <ControlPanel
            algorithm={algorithm}
            setAlgorithm={setAlgorithm}
            onSolve={handleSolve}
            onHint={handleHint}
            onReset={handleReset}
            onClear={handleClear}
            onNewGame={loadNewPuzzle}
            onChangeDifficulty={setDifficulty}
            solving={solving}
            disabled={gameState !== 'playing'}
            difficulty={difficulty}
          />

          {/* INFO CARD */}
          <div className={styles.infoCard}>
            <h3>⚡ Solver Info</h3>

            <p>
              <strong>Constraint Propagation:</strong><br />
              Extremely fast solving algorithm.
            </p>

            <p>
              <strong>Backtracking:</strong><br />
              Classic recursive solving method.
            </p>

            <p>
              ⏱️ Time: {formatTime(timer)}
            </p>

            <p>
              💡 Hints Left: {hints}
            </p>
          </div>

          {/* WIN CARD */}
          {gameState === 'won' && (
            <div className={styles.winPanel}>
              <h2>🎉 Puzzle Solved!</h2>

              <p>
                Completed in {formatTime(timer)}
              </p>

              <button
                onClick={loadNewPuzzle}
                className={styles.primaryButton}
              >
                Next Puzzle
              </button>
            </div>
          )}

        </aside>

      </main>
    </div>
  );
}
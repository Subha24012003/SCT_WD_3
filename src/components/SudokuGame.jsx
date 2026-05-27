'use client';

import React, { useState, useEffect, useRef } from 'react';
import SudokuGrid from './SudokuGrid';
import ControlPanel from './ControlPanel';
import styles from '../styles/SudokuGame.module.css';

export default function SudokuGame() {

  // SAMPLE PUZZLE
  const samplePuzzle = [
    5,3,0,0,7,0,0,0,0,
    6,0,0,1,9,5,0,0,0,
    0,9,8,0,0,0,0,6,0,
    8,0,0,0,6,0,0,0,3,
    4,0,0,8,0,3,0,0,1,
    7,0,0,0,2,0,0,0,6,
    0,6,0,0,0,0,2,8,0,
    0,0,0,4,1,9,0,0,5,
    0,0,0,0,8,0,0,7,9
  ];

  const [grid, setGrid] = useState(samplePuzzle);
  const [originalGrid] = useState(samplePuzzle);
  const [solution, setSolution] = useState(null);
  const [solving, setSolving] = useState(false);
  const [algorithm, setAlgorithm] = useState('backtrack');
  const [gameState, setGameState] = useState('playing');
  const [hints, setHints] = useState(3);
  const [difficulty, setDifficulty] = useState('medium');
  const [timer, setTimer] = useState(0);

  const timerRef = useRef(null);

  // TIMER
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimer((t) => t + 1);
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, []);

  // HANDLE INPUT
  const handleCellChange = (index, value) => {
    const num = parseInt(value) || 0;

    if (originalGrid[index] === 0 && num >= 0 && num <= 9) {
      const newGrid = [...grid];
      newGrid[index] = num;
      setGrid(newGrid);
    }
  };

  // VALIDATION
  const isValid = (board, row, col, num) => {

    // ROW
    for (let x = 0; x < 9; x++) {
      if (board[row][x] === num) return false;
    }

    // COLUMN
    for (let x = 0; x < 9; x++) {
      if (board[x][col] === num) return false;
    }

    // BOX
    const startRow = row - row % 3;
    const startCol = col - col % 3;

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[i + startRow][j + startCol] === num) {
          return false;
        }
      }
    }

    return true;
  };

  // SOLVER
  const solveSudoku = (board) => {

    for (let row = 0; row < 9; row++) {

      for (let col = 0; col < 9; col++) {

        if (board[row][col] === 0) {

          for (let num = 1; num <= 9; num++) {

            if (isValid(board, row, col, num)) {

              board[row][col] = num;

              if (solveSudoku(board)) {
                return true;
              }

              board[row][col] = 0;
            }
          }

          return false;
        }
      }
    }

    return true;
  };

  // SOLVE BUTTON
  const handleSolve = () => {

    setSolving(true);

    const board = [];

    for (let i = 0; i < 9; i++) {
      board.push(grid.slice(i * 9, i * 9 + 9));
    }

    const solvedBoard = JSON.parse(JSON.stringify(board));

    if (solveSudoku(solvedBoard)) {

      const flatSolved = solvedBoard.flat();

      setSolution(flatSolved);
      setGameState('won');

    } else {
      alert('No solution exists');
    }

    setSolving(false);
  };

  // RESET
  const handleReset = () => {
    setGrid(samplePuzzle);
    setSolution(null);
    setGameState('playing');
    setTimer(0);
  };

  // CLEAR
  const handleClear = () => {
    const cleared = originalGrid.map((val) =>
      val !== 0 ? val : 0
    );

    setGrid(cleared);
    setSolution(null);
  };

  // NEW GAME
  const loadNewPuzzle = () => {
    handleReset();
  };

  // HINT
  const handleHint = () => {
    alert('Hint feature coming soon!');
  };

  // TIMER FORMAT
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

      {/* MAIN CONTENT */}
      <main className={styles.mainContent}>

        {/* GRID */}
        <div className={styles.gridWrapper}>

          <SudokuGrid
            grid={solution || grid}
            originalGrid={originalGrid}
            onCellChange={handleCellChange}
            disabled={gameState === 'won'}
          />

        </div>

        {/* SIDEBAR */}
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
            disabled={false}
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

          {/* WIN PANEL */}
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
                New Puzzle
              </button>

            </div>
          )}

        </aside>

      </main>
    </div>
  );
}
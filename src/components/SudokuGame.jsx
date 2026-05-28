'use client';

import React, { useState, useEffect, useRef } from 'react';
import SudokuGrid from './SudokuGrid';
import ControlPanel from './ControlPanel';
import styles from '../styles/SudokuGame.module.css';

export default function SudokuGame() {
  const puzzles = [
    [
      5,3,0,0,7,0,0,0,0,
      6,0,0,1,9,5,0,0,0,
      0,9,8,0,0,0,0,6,0,
      8,0,0,0,6,0,0,0,3,
      4,0,0,8,0,3,0,0,1,
      7,0,0,0,2,0,0,0,6,
      0,6,0,0,0,0,2,8,0,
      0,0,0,4,1,9,0,0,5,
      0,0,0,0,8,0,0,7,9
    ],
    [
      0,0,3,0,2,0,6,0,0,
      9,0,0,3,0,0,0,0,1,
      0,0,1,8,0,0,4,0,0,
      0,0,8,1,0,2,9,0,0,
      7,0,0,0,0,0,0,0,8,
      0,0,6,7,0,8,2,0,0,
      0,0,2,0,0,6,3,0,0,
      8,0,0,0,0,1,0,0,4,
      0,0,0,0,5,0,1,0,0
    ]
  ];

  const [currentPuzzleIndex, setCurrentPuzzleIndex] = useState(0);
  const [manualMode, setManualMode] = useState(false);

  const [originalGrid, setOriginalGrid] = useState([...puzzles[0]]);
  const [grid, setGrid] = useState([...puzzles[0]]);

  const [algorithm, setAlgorithm] = useState('constraint');
  const [difficulty, setDifficulty] = useState('medium');

  const [solving, setSolving] = useState(false);
  const [hints, setHints] = useState(3);
  const [timer, setTimer] = useState(0);

  const [stats, setStats] = useState(null);
  const [gameState, setGameState] = useState('playing');

  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimer((t) => t + 1);
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, []);

  const checkWin = (board) => {
    return board.every((cell) => cell !== 0);
  };

  const isValid = (board, row, col, num) => {
    for (let x = 0; x < 9; x++) {
      if (x !== col && board[row * 9 + x] === num) {
        return false;
      }
    }

    for (let x = 0; x < 9; x++) {
      if (x !== row && board[x * 9 + col] === num) {
        return false;
      }
    }

    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;

    for (let i = startRow; i < startRow + 3; i++) {
      for (let j = startCol; j < startCol + 3; j++) {
        if (
          (i !== row || j !== col) &&
          board[i * 9 + j] === num
        ) {
          return false;
        }
      }
    }

    return true;
  };

  const isBoardValid = (board) => {
    for (let i = 0; i < 81; i++) {
      const value = board[i];

      if (value !== 0) {
        board[i] = 0;

        const row = Math.floor(i / 9);
        const col = i % 9;

        if (!isValid(board, row, col, value)) {
          board[i] = value;
          return false;
        }

        board[i] = value;
      }
    }

    return true;
  };

  const solveSudokuBacktrack = (board) => {
    const stats = {
      iterations: 0,
      backtracks: 0
    };

    const solve = () => {
      stats.iterations++;

      for (let i = 0; i < 81; i++) {
        if (board[i] === 0) {
          const row = Math.floor(i / 9);
          const col = i % 9;

          for (let num = 1; num <= 9; num++) {
            if (isValid(board, row, col, num)) {
              board[i] = num;

              if (solve()) return true;

              board[i] = 0;
              stats.backtracks++;
            }
          }

          return false;
        }
      }

      return true;
    };

    const result = solve();

    return {
      grid: board,
      solved: result,
      stats
    };
  };

  const solveSudokuConstraint = (inputGrid) => {
    const possibilities = inputGrid.map((val) =>
      val !== 0
        ? [val]
        : [1,2,3,4,5,6,7,8,9]
    );

    const stats = {
      iterations: 0,
      backtracks: 0
    };

    function propagate() {
      let changed = true;

      while (changed) {
        changed = false;

        for (let i = 0; i < 81; i++) {
          if (possibilities[i].length === 0) {
            return false;
          }

          if (possibilities[i].length === 1) {
            const num = possibilities[i][0];

            const row = Math.floor(i / 9);
            const col = i % 9;

            for (let j = 0; j < 9; j++) {
              const idx = row * 9 + j;

              if (
                idx !== i &&
                possibilities[idx].includes(num)
              ) {
                possibilities[idx] =
                  possibilities[idx].filter(
                    (x) => x !== num
                  );

                changed = true;
              }
            }

            for (let j = 0; j < 9; j++) {
              const idx = j * 9 + col;

              if (
                idx !== i &&
                possibilities[idx].includes(num)
              ) {
                possibilities[idx] =
                  possibilities[idx].filter(
                    (x) => x !== num
                  );

                changed = true;
              }
            }

            const boxRow =
              Math.floor(row / 3) * 3;

            const boxCol =
              Math.floor(col / 3) * 3;

            for (
              let r = boxRow;
              r < boxRow + 3;
              r++
            ) {
              for (
                let c = boxCol;
                c < boxCol + 3;
                c++
              ) {
                const idx = r * 9 + c;

                if (
                  (r !== row || c !== col) &&
                  possibilities[idx].includes(num)
                ) {
                  possibilities[idx] =
                    possibilities[idx].filter(
                      (x) => x !== num
                    );

                  changed = true;
                }
              }
            }
          }
        }
      }

      return true;
    }

    function solve() {
      stats.iterations++;

      if (!propagate()) return false;

      let minIdx = -1;
      let minCount = 10;

      for (let i = 0; i < 81; i++) {
        const count = possibilities[i].length;

        if (
          count > 1 &&
          count < minCount
        ) {
          minIdx = i;
          minCount = count;
        }
      }

      if (minIdx === -1) return true;

      const candidates = [
        ...possibilities[minIdx]
      ];

      const savedState =
        possibilities.map((p) => [...p]);

      for (const num of candidates) {
        possibilities[minIdx] = [num];

        if (solve()) {
          return true;
        }

        for (let i = 0; i < 81; i++) {
          possibilities[i] = [...savedState[i]];
        }

        stats.backtracks++;
      }

      return false;
    }

    const solved = solve();

    return {
      grid: possibilities.map(
        (p) => p[0] || 0
      ),
      solved,
      stats
    };
  };

  const handleCellChange = (index, value) => {
    if (
      !manualMode &&
      originalGrid[index] !== 0
    ) {
      return;
    }

    const num = parseInt(value) || 0;

    if (num >= 0 && num <= 9) {
      const newGrid = [...grid];

      newGrid[index] = num;

      setGrid(newGrid);

      if (checkWin(newGrid)) {
        setGameState('won');
      }
    }
  };

  const handleSolve = () => {
    setSolving(true);

    if (!isBoardValid([...grid])) {
      alert('Invalid Sudoku configuration');
      setSolving(false);
      return;
    }

    setTimeout(() => {
      const gridCopy = [...grid];

      const result =
        algorithm === 'constraint'
          ? solveSudokuConstraint(gridCopy)
          : solveSudokuBacktrack(gridCopy);

      if (result.solved) {
        setGrid(result.grid);
        setStats(result.stats);
        setGameState('won');
      } else {
        alert('No solution exists');
      }

      setSolving(false);
    }, 100);
  };

  const handleReset = () => {
    setGrid([...originalGrid]);
    setTimer(0);
    setGameState('playing');
    setStats(null);
  };

  const handleClear = () => {
    const clearedGrid = manualMode
      ? Array(81).fill(0)
      : originalGrid.map((cell) => cell);

    setGrid(clearedGrid);

    setTimer(0);
    setGameState('playing');
    setStats(null);
  };

  const loadNewPuzzle = () => {
    const nextIndex =
      (currentPuzzleIndex + 1) %
      puzzles.length;

    const newPuzzle = puzzles[nextIndex];

    setCurrentPuzzleIndex(nextIndex);
    setOriginalGrid([...newPuzzle]);
    setGrid([...newPuzzle]);

    setTimer(0);
    setHints(3);
    setGameState('playing');
    setStats(null);
  };

  const toggleManualMode = () => {
    if (!manualMode) {
      const emptyGrid = Array(81).fill(0);

      setOriginalGrid(emptyGrid);
      setGrid(emptyGrid);
    } else {
      const puzzle = puzzles[0];

      setOriginalGrid([...puzzle]);
      setGrid([...puzzle]);
    }

    setTimer(0);
    setStats(null);
    setGameState('playing');

    setManualMode(!manualMode);
  };

  const handleHint = () => {
    if (hints <= 0) {
      alert('No hints left');
      return;
    }

    const solution =
      algorithm === 'constraint'
        ? solveSudokuConstraint([...grid]).grid
        : solveSudokuBacktrack([...grid]).grid;

    for (let i = 0; i < 81; i++) {
      if (
        grid[i] === 0 &&
        (manualMode || originalGrid[i] === 0)
      ) {
        const newGrid = [...grid];

        newGrid[i] = solution[i];

        setGrid(newGrid);
        setHints(hints - 1);

        break;
      }
    }
  };

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);

    const mins = Math.floor(
      (seconds % 3600) / 60
    );

    const secs = seconds % 60;

    return `${hrs
      .toString()
      .padStart(2, '0')}:${mins
      .toString()
      .padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  return (
    <div className={styles.gameContainer}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>
            <span className={styles.logo}>
              🧠
            </span>
            AI Sudoku Solver
          </h1>

          <p className={styles.subtitle}>
            Enter your own Sudoku or solve generated puzzles
          </p>
        </div>
      </header>

      <main className={styles.mainContent}>
        <div className={styles.gameArea}>
          <div className={styles.gridWrapper}>
            <SudokuGrid
              grid={grid}
              originalGrid={originalGrid}
              onCellChange={handleCellChange}
              disabled={
                solving ||
                gameState !== 'playing'
              }
            />
          </div>

          <aside className={styles.sidebar}>
            <div className={styles.statsPanel}>
              <div className={styles.statItem}>
                <label>⏱ Time</label>
                <span>
                  {formatTime(timer)}
                </span>
              </div>

              <div className={styles.statItem}>
                <label>💡 Hints</label>
                <span>{hints}/3</span>
              </div>

              <div className={styles.statItem}>
                <label>📊 Mode</label>
                <span className={styles.diffBadge}>
                  {manualMode
                    ? 'Manual'
                    : 'Puzzle'}
                </span>
              </div>

              {stats && (
                <>
                  <div className={styles.divider} />

                  <div className={styles.statItem}>
                    <label>Iterations</label>
                    <span>
                      {stats.iterations}
                    </span>
                  </div>

                  <div className={styles.statItem}>
                    <label>Backtracks</label>
                    <span>
                      {stats.backtracks}
                    </span>
                  </div>
                </>
              )}
            </div>

            <ControlPanel
              algorithm={algorithm}
              setAlgorithm={setAlgorithm}
              onSolve={handleSolve}
              onHint={handleHint}
              onReset={handleReset}
              onClear={handleClear}
              onNewGame={loadNewPuzzle}
              onChangeDifficulty={setDifficulty}
              onManualMode={toggleManualMode}
              manualMode={manualMode}
              solving={solving}
              disabled={
                gameState !== 'playing'
              }
              difficulty={difficulty}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
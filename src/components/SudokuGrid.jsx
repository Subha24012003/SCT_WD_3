'use client';

import React, { useState } from 'react';
import styles from '../styles/SudokuGrid.module.css';

export default function SudokuGrid({
  grid,
  originalGrid,
  onCellChange,
  disabled = false
}) {
  const [selectedCell, setSelectedCell] = useState(null);

  const getRelatedCells = (index) => {
    const related = new Set();

    const row = Math.floor(index / 9);
    const col = index % 9;

    for (let i = 0; i < 9; i++) {
      related.add(row * 9 + i);
      related.add(i * 9 + col);
    }

    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;

    for (let i = boxRow; i < boxRow + 3; i++) {
      for (let j = boxCol; j < boxCol + 3; j++) {
        related.add(i * 9 + j);
      }
    }

    return related;
  };

  const hasConflict = (index, value) => {
    if (value === 0) return false;

    const row = Math.floor(index / 9);
    const col = index % 9;

    for (let i = 0; i < 9; i++) {
      if (i !== col && grid[row * 9 + i] === value) {
        return true;
      }
    }

    for (let i = 0; i < 9; i++) {
      if (i !== row && grid[i * 9 + col] === value) {
        return true;
      }
    }

    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;

    for (let i = boxRow; i < boxRow + 3; i++) {
      for (let j = boxCol; j < boxCol + 3; j++) {
        if (
          (i !== row || j !== col) &&
          grid[i * 9 + j] === value
        ) {
          return true;
        }
      }
    }

    return false;
  };

  const relatedCells =
    selectedCell !== null
      ? getRelatedCells(selectedCell)
      : new Set();

  return (
    <div className={styles.gridContainer}>
      <div className={styles.grid}>
        {grid.map((value, index) => {
          const row = Math.floor(index / 9);
          const col = index % 9;

          const original = originalGrid[index] !== 0;
          const selected = selectedCell === index;
          const related =
            relatedCells.has(index) &&
            index !== selectedCell;

          const conflict = hasConflict(index, value);

          return (
            <input
              key={index}
              type="text"
              maxLength="1"
              value={value === 0 ? '' : value}
              disabled={disabled || original}
              onClick={() => setSelectedCell(index)}
              onChange={(e) => {
                const val = e.target.value;

                if (/^[1-9]$/.test(val)) {
                  onCellChange(index, parseInt(val));
                } else if (val === '') {
                  onCellChange(index, 0);
                }
              }}
              className={`
                ${styles.cell}
                ${original ? styles.cellOriginal : styles.cellEditable}
                ${selected ? styles.cellSelected : ''}
                ${related ? styles.cellRelated : ''}
                ${conflict ? styles.cellConflict : ''}
                ${col === 2 || col === 5 ? styles.borderRightThick : ''}
                ${row === 2 || row === 5 ? styles.borderBottomThick : ''}
              `}
            />
          );
        })}
      </div>
    </div>
  );
}
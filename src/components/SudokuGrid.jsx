// components/SudokuGrid.jsx - Grid rendering component
import React, { useCallback, useState } from 'react';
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
    const boxRow = Math.floor(row / 3);
    const boxCol = Math.floor(col / 3);

    // Add row cells
    for (let i = 0; i < 9; i++) {
      related.add(row * 9 + i);
    }

    // Add column cells
    for (let i = 0; i < 9; i++) {
      related.add(i * 9 + col);
    }

    // Add box cells
    for (let i = boxRow * 3; i < boxRow * 3 + 3; i++) {
      for (let j = boxCol * 3; j < boxCol * 3 + 3; j++) {
        related.add(i * 9 + j);
      }
    }

    return related;
  };

  const handleCellClick = (index) => {
    if (!disabled && originalGrid[index] === 0) {
      setSelectedCell(selectedCell === index ? null : index);
    }
  };

  const handleKeyDown = (e, index) => {
    if (originalGrid[index] !== 0) return;

    if (e.key >= '1' && e.key <= '9') {
      onCellChange(index, e.key);
      e.preventDefault();
    } else if (e.key === '0' || e.key === 'Backspace' || e.key === 'Delete') {
      onCellChange(index, 0);
      e.preventDefault();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const row = Math.floor(index / 9);
      const col = index % 9;
      let newIndex = index;

      if (e.key === 'ArrowUp') newIndex = (row - 1 + 9) % 9 * 9 + col;
      else if (e.key === 'ArrowDown') newIndex = (row + 1) % 9 * 9 + col;
      else if (e.key === 'ArrowLeft') newIndex = row * 9 + ((col - 1 + 9) % 9);
      else if (e.key === 'ArrowRight') newIndex = row * 9 + ((col + 1) % 9);

      setSelectedCell(newIndex);
      e.preventDefault();
    }
  };

  const relatedCells = selectedCell !== null ? getRelatedCells(selectedCell) : new Set();

  return (
    <div className={styles.gridContainer}>
      <div className={styles.grid}>
        {grid.map((value, index) => {
          const row = Math.floor(index / 9);
          const col = index % 9;
          const isOriginal = originalGrid[index] !== 0;
          const isSelected = index === selectedCell;
          const isRelated = relatedCells.has(index) && index !== selectedCell;
          const boxRow = Math.floor(row / 3);
          const boxCol = Math.floor(col / 3);
          const isBoxStart = row % 3 === 0 && col % 3 === 0;

          return (
            <input
              key={index}
              type="text"
              inputMode="numeric"
              value={value || ''}
              onChange={(e) => onCellChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onClick={() => handleCellClick(index)}
              disabled={disabled || isOriginal}
              maxLength="1"
              className={`
                ${styles.cell}
                ${isOriginal ? styles.cellOriginal : styles.cellEditable}
                ${isSelected ? styles.cellSelected : ''}
                ${isRelated ? styles.cellRelated : ''}
                ${col === 8 ? styles.borderRight : ''}
                ${row === 8 ? styles.borderBottom : ''}
                ${col % 3 === 2 && col !== 8 ? styles.borderRightThick : ''}
                ${row % 3 === 2 && row !== 8 ? styles.borderBottomThick : ''}
              `}
            />
          );
        })}
      </div>
    </div>
  );
}
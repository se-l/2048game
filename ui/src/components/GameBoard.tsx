import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Grid as GridType } from '../models';

interface Props {
  grid: GridType;
}

export const GameBoard: React.FC<Props> = ({ grid }) => {
  const size = grid.length;

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: `repeat(${size}, 1fr)`,
      gap: 1.5,
      background: '#ffe4c4',
      p: 2,
      borderRadius: 3,
      boxShadow: 3,
      width: 420,
      maxWidth: '90vw',
    }}>
      {grid.map((row, r) =>
        row.map((val, c) => {
          const key = `${r}-${c}`;
          const colorMap: Record<number, string> = {
            0: '#faf3e0',
            2: '#ffefd5',
            4: '#ffd1dc',
            8: '#ffb6c1',
            16: '#ffa07a',
            32: '#f08080',
            64: '#fa8072',
            128: '#ffd700',
            256: '#32cd32',
            512: '#1e90ff',
            1024: '#6a5acd',
            2048: '#ff6f61',
            4096: '#ff6f61',
          };
          const bg = colorMap[val] || '#ffe4e1';
          return (
            <Box key={key} sx={{
              position: 'relative',
              aspectRatio: '1 / 1',
              borderRadius: 2,
              background: bg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}>
              {/* merge sparkle removed per request */}
              <Typography variant="h5" sx={{ fontWeight: 800, color: val ? '#4a4a4a' : '#c0c0c0' }}>{val || ''}</Typography>
            </Box>
          );
        })
      )}
    </Box>
  );
};


export default GameBoard;

import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import { HintMetrics, HintModel } from '../models';

interface Props {
  metrics?: HintMetrics;
  onHint: (model: HintModel) => void;
  onAutoPilot?: (model: HintModel) => void;
  autoPilotActive?: boolean;
}

export const HintPanel: React.FC<Props> = ({ metrics, onHint, onAutoPilot, autoPilotActive }) => {
  return (
    <Box sx={{ p: 2, borderRadius: 2, boxShadow: 2, background: '#ffffff', minWidth: 260 }}>
      <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>Hints</Typography>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1 }}>
        <Chip color="secondary" label={metrics?.model || 'expectimax python'} />
        <img alt="bot" src="https://media.giphy.com/media/l3vR1Xxw3nq6d5V7W/giphy.gif" style={{ width: 36, height: 36, borderRadius: 8 }} />
      </Box>
      <Typography variant="body2">Boards simulated: <b>{metrics?.boardsSimulated ?? '—'}</b></Typography>
      <Typography variant="body2">Depth: <b>{metrics?.depth ?? '—'}</b></Typography>
      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
              <Button variant="contained" color="secondary" onClick={() => onHint(HintModel.ExpectimaxPython)}>Get hint</Button>
              <Button variant="outlined" color={autoPilotActive ? 'success' : 'primary'} onClick={() => onAutoPilot?.(HintModel.ExpectimaxPython)}>
                {autoPilotActive ? 'Auto-Pilot: On' : 'Auto-Pilot'}
              </Button>
            </Box>

      {/* Render hint metrics under the button when available */}
      {metrics && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>Latest hint</Typography>
          {/* Direction as arrow symbol */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  Move: {metrics.move}
              </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>Direction:</Typography>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              {metrics.direction === 0 ? '▲' : metrics.direction === 1 ? '▼' : metrics.direction === 2 ? '◀' : '▶'}
            </Typography>
          </Box>
          {/* Other metrics as a small table */}
          <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', '& td': { borderTop: '1px solid #eee', py: 0.5 } }}>
            <tbody>
              <tr>
                <td><Typography variant="body2" sx={{ color: 'text.secondary' }}>Model</Typography></td>
                <td style={{ textAlign: 'right' }}><Chip size="small" color="secondary" label={metrics.model} /></td>
              </tr>
              {typeof metrics.boardsSimulated !== 'undefined' && (
                <tr>
                  <td><Typography variant="body2" sx={{ color: 'text.secondary' }}>Boards simulated</Typography></td>
                  <td style={{ textAlign: 'right' }}><Typography variant="body2"><b>{metrics.boardsSimulated}</b></Typography></td>
                </tr>
              )}
              {typeof metrics.depth !== 'undefined' && (
                <tr>
                  <td><Typography variant="body2" sx={{ color: 'text.secondary' }}>Depth</Typography></td>
                  <td style={{ textAlign: 'right' }}><Typography variant="body2"><b>{metrics.depth}</b></Typography></td>
                </tr>
              )}
              {typeof metrics.duration !== 'undefined' && (
                  <tr>
                      <td><Typography variant="body2" sx={{ color: 'text.secondary' }}>Duration [s]</Typography></td>
                      <td style={{ textAlign: 'right' }}><Typography variant="body2"><b>{metrics.duration}</b></Typography></td>
                  </tr>
              )}
            </tbody>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default HintPanel;

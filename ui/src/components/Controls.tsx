import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import {Direction} from "../models.ts";

interface Props {
  onStart: () => void;
  onMove: (dir: Direction) => void;
}

export const Controls: React.FC<Props> = ({ onStart, onMove }) => {
  const [pressed, setPressed] = React.useState<Record<Direction, boolean>>({
    [Direction.Up]: false,
    [Direction.Down]: false,
    [Direction.Left]: false,
    [Direction.Right]: false,
  });

  const light = (dir: Direction) => setPressed((p) => ({ ...p, [dir]: true }));
  const unlight = (dir: Direction) => setPressed((p) => ({ ...p, [dir]: false }));

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const map: Record<string, Direction | undefined> = {
        ArrowUp: Direction.Up,
        ArrowDown: Direction.Down,
        ArrowLeft: Direction.Left,
        ArrowRight: Direction.Right,
        w: Direction.Up,
        s: Direction.Down,
        a: Direction.Left,
        d: Direction.Right,
      };
      const dir = map[key];
      if (dir !== undefined) {
        e.preventDefault();
        light(dir);
        onMove(dir);
      }
    };
    const up = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const map: Record<string, Direction | undefined> = {
        ArrowUp: Direction.Up,
        ArrowDown: Direction.Down,
        ArrowLeft: Direction.Left,
        ArrowRight: Direction.Right,
        w: Direction.Up,
        s: Direction.Down,
        a: Direction.Left,
        d: Direction.Right,
      };
      const dir = map[key];
      if (dir !== undefined) {
        unlight(dir);
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // simple swipe detection within the controls area
  const startRef = React.useRef<{x: number; y: number} | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    startRef.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = startRef.current;
    startRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    const threshold = 24; // px
    if (adx < threshold && ady < threshold) return;
    let dir: Direction;
    if (adx > ady) dir = dx > 0 ? Direction.Right : Direction.Left;
    else dir = dy > 0 ? Direction.Down : Direction.Up;
    light(dir);
    setTimeout(() => unlight(dir), 150);
    onMove(dir);
  };
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', gap: 2, alignSelf: 'center' }}>
        {/*<Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Board</Typography>*/}
        {/*<Select size="small" value={String(size)} onChange={(e) => onSizeChange(Number(e.target.value))}>*/}
        {/*  {[3,4,5,6].map((n) => <MenuItem key={n} value={String(n)}>{n} × {n}</MenuItem>)}*/}
        {/*</Select>*/}
        <Button color="primary" variant="contained" onClick={onStart} startIcon={<img alt="start" src="https://media.giphy.com/media/5xaOcLGvzHxDKjufnLW/giphy.gif" style={{ width: 24, height: 24, borderRadius: 8 }} />}>Restart</Button>
      </Box>

      <Box onPointerDown={onPointerDown} onPointerUp={onPointerUp} sx={{ display: 'grid', gridTemplateAreas: `'.. up ..' 'left .. right' '.. down ..'`, gap: 1.5, justifyItems: 'center', alignItems: 'center', width: 220, alignSelf: 'center' }}>
        <Button onClick={() => { light(Direction.Up); onMove(Direction.Up); setTimeout(() => unlight(Direction.Up), 120); }}
                sx={{ gridArea: 'up', borderRadius: '50%', p: 1.5, width: 64, height: 64, transition: 'background-color 120ms', bgcolor: pressed[Direction.Up] ? 'primary.light' : undefined }}
                variant="outlined">
          <Typography variant="h5" sx={{ fontWeight: 900 }}>▲</Typography>
        </Button>
        <Button onClick={() => { light(Direction.Left); onMove(Direction.Left); setTimeout(() => unlight(Direction.Left), 120); }}
                sx={{ gridArea: 'left', borderRadius: '50%', p: 1.5, width: 64, height: 64, transition: 'background-color 120ms', bgcolor: pressed[Direction.Left] ? 'secondary.light' : undefined }}
                variant="outlined" color="secondary">
          <Typography variant="h5" sx={{ fontWeight: 900 }}>◀</Typography>
        </Button>
        <Button onClick={() => { light(Direction.Right); onMove(Direction.Right); setTimeout(() => unlight(Direction.Right), 120); }}
                sx={{ gridArea: 'right', borderRadius: '50%', p: 1.5, width: 64, height: 64, transition: 'background-color 120ms', bgcolor: pressed[Direction.Right] ? 'secondary.light' : undefined }}
                variant="outlined" color="secondary">
          <Typography variant="h5" sx={{ fontWeight: 900 }}>▶</Typography>
        </Button>
        <Button onClick={() => { light(Direction.Down); onMove(Direction.Down); setTimeout(() => unlight(Direction.Down), 120); }}
                sx={{ gridArea: 'down', borderRadius: '50%', p: 1.5, width: 64, height: 64, transition: 'background-color 120ms', bgcolor: pressed[Direction.Down] ? 'primary.light' : undefined }}
                variant="outlined">
          <Typography variant="h5" sx={{ fontWeight: 900 }}>▼</Typography>
        </Button>
      </Box>
    </Box>
  );
};

export default Controls;
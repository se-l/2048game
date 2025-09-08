import {useEffect, useState} from "react";
import {ThemeProvider} from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Snackbar from '@mui/material/Snackbar';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import theme from './theme';
import GameBoard from './components/GameBoard';
import Controls from './components/Controls';
import HintPanel from './components/HintPanel';
import {defaultSocket} from './ws';
import {Direction, type GameState, HintModel} from './models';

function App() {
    const [autoPilot, setAutoPilot] = useState<boolean>(false);
    const [state, setState] = useState<GameState>({size: 4, grid: Array.from({length: 4}, () => Array.from({length: 4}, () => 0)), score: 0, moves: 0});
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string | undefined>('');

    useEffect(() => {
        const off: () => void = defaultSocket.onMessage((msg) => {
            console.log(msg);
            // console.log(msg.channel);

            if (msg.channel === 'state') setState(msg.state);
            if (msg.channel === 'status')
            {
                // console.log(msg.message);
                setStatus(msg.message);
                if (msg.message === 'Game Over') setAutoPilot(false);
            }

            if (msg.channel === 'hintMetrics') setState((s) => ({...s, hintMetrics: msg.metrics}));
            if (msg.channel === 'error') {
                setError(msg.message);
                if (msg.message === 'Game Over') setAutoPilot(false);
            }
        });
        // auto-start default game
        defaultSocket.startGame(4);
        return off;
    }, []);


    const handleStart = () => {
        setStatus("");
        setAutoPilot(false);
        defaultSocket.startGame(state.size);
    }
    const handleMove = (dir: Direction) => defaultSocket.move(dir);
    const handleHint = (model: HintModel) => defaultSocket.hint(model);

    // Auto-Pilot effect: whenever hintMetrics arrive and auto-pilot is enabled, perform the hinted move and request another hint
    useEffect(() => {
        if (!autoPilot) return;
        if (status === 'Game Over') return;
        const dir = state.hintMetrics?.direction;
        if (dir === undefined || dir === null) return;
        // perform move then request next hint
        defaultSocket.move(dir);
        // slight delay to let state update server-side, then request next hint
        const t = setTimeout(() => defaultSocket.hint(HintModel.ExpectimaxPython), 50);
        return () => clearTimeout(t);
    }, [state.hintMetrics, autoPilot]);

    const toggleAutoPilot = (model: HintModel) => {
        setAutoPilot((prev) => {
            const next = !prev;
            // when turning on, request the first hint
            if (next) {
                defaultSocket.hint(model);
            }
            return next;
        });
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ p: 3, minHeight: '100vh', bgcolor: 'background.default' }}>
                <Typography variant="h4" sx={{ fontWeight: 900, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <img alt="logo" src="https://media.giphy.com/media/3oEduY6M1b0v2wlGki/giphy.gif" style={{ width: 36, height: 36, borderRadius: 10 }} />
                    2048 Game
                </Typography>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary', mb: 2 }}>Score: <b>{state.score}</b> · Moves: <b>{state.moves}</b> {status ? `· ${status}` : ''}</Typography>

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 3 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center', position: 'relative' }}>
                        {/* Game area */}
                        <Box sx={{ position: 'relative' }}>
                            <GameBoard grid={state.grid} />
                            {/* Game Over overlay */}
                            {status === "Game Over" && (
                                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(0,0,0,0.45)', zIndex: 2 }}>
                                    <Box sx={{ px: 4, py: 2, borderRadius: 2, bgcolor: '#ffffffdd', boxShadow: 4 }}>
                                        <Typography variant="h3" sx={{ fontWeight: 900, color: 'error.main', textTransform: 'uppercase', letterSpacing: 2 }}>Game Over</Typography>
                                    </Box>
                                </Box>
                            )}
                        </Box>
                        <Controls onStart={handleStart} onMove={handleMove} />
                    </Box>
                    <HintPanel metrics={state.hintMetrics} onHint={handleHint} onAutoPilot={toggleAutoPilot} autoPilotActive={autoPilot} />
                </Box>

                <Snackbar
                    open={!!error}
                    autoHideDuration={5000}
                    onClose={() => setError(null)}
                    message={error}
                    action={
                        <IconButton size="small" aria-label="close" color="inherit" onClick={() => setError(null)}>
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    }
                    anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                />
            </Box>
        </ThemeProvider>
);
}

export default App;

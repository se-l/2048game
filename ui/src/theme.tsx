import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#ff6f61' },
    secondary: { main: '#6a5acd' },
    background: { default: '#fffaf0', paper: '#ffffff' },
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Cantarell, Noto Sans, Arial',
    h4: { fontWeight: 800 },
  },
});

export default theme;

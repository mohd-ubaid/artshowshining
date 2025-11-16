// src/theme/emeraldTheme.js
import { createTheme } from '@mui/material/styles';

export const emeraldTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#1E7145' },
    secondary: { main: '#2B88D8' },
    background: { default: '#0B0F14', paper: '#0B0F14' },
    text: { primary: '#F2F6FC' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        containedPrimary: { color: '#FFFFFF' }, // ensure crisp contrast
      },
    },
  },
});

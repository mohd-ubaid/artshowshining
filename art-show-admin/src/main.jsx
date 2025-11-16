import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { UserProvider } from './auth/UserContext.jsx';
import { BrowserRouter } from 'react-router-dom';
import 'react-quill/dist/quill.snow.css';

const theme = createTheme({
  palette: { mode: 'light', primary: { main: '#1e7145' } },
  shape: { borderRadius: 12 },
});

// StrictMode double-mounts in dev (causing duplicate GET calls).
// Enable it only in production if you wish.
const isProd = import.meta.env.MODE === 'production';

const app = (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <UserProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </UserProvider>
  </ThemeProvider>
);

ReactDOM.createRoot(document.getElementById('root')).render(
  isProd ? <React.StrictMode>{app}</React.StrictMode> : app
);

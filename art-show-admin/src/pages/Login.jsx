// src/pages/Login.jsx
import * as React from 'react';
import {
  Box,
  Container,
  Paper,
  TextField,
  Stack,
  Button,
  Typography,
  Alert,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../auth/UserContext.jsx';

export default function Login() {
  const navigate = useNavigate();
  const { signIn } = useUser();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [authCode, setAuthCode] = React.useState(''); // <- new field

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await signIn({ email, password });
      // success -> go home
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Container
      maxWidth="sm"
      sx={{ py: 8, display: 'grid', placeItems: 'center' }}
    >
      <Paper
        variant="outlined"
        sx={{
          width: '100%',
          p: 3,
          borderRadius: 2,
          maxWidth: 400,
        }}
      >
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          Sign in
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            {!!error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Email"
              type="email"
              fullWidth
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <TextField
              label="Password"
              type="password"
              fullWidth
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              sx={{ mt: 1 }}
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </Button>

            {/* You can still keep Google | Apple | Meta buttons below if you want */}
          </Stack>
        </Box>
      </Paper>
    </Container>
  );
}

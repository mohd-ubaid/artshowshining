// src/components/Footer.jsx
import * as React from 'react';
import { Box, Container, Typography } from '@mui/material';

export default function Footer({ brand = 'React + MUI Auth' }) {
  return (
    <Box
      component="footer"
      sx={{
        borderTop: '1px dashed',
        borderColor: 'divider',
        mt: 2,
        py: 2,
        bgcolor: 'var(--brand-footer-bg)',
        color: 'var(--brand-footer-text)',
      }}
    >
      <Container
        maxWidth="lg"
        sx={{ display: 'flex', justifyContent: 'center' }}
      >
        <Typography variant="caption">
          © {new Date().getFullYear()} {brand}
        </Typography>
      </Container>
    </Box>
  );
}

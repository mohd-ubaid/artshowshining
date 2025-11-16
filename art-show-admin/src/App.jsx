// src/App.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, Toolbar } from '@mui/material';

import ProtectedRoute from './components/ProtectedRoute.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import CRM from './pages/CRM.jsx';
import Exhibitions from './pages/Exhibitions.jsx';
import AdminBranding from './pages/Admin.jsx'; // ← make sure this file exists
import Material from './pages/Material.jsx'; // ← blank page you create
export default function App() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
      }}
    >
      <Header title="Art-Show-Shining" />
      <Toolbar /> {/* spacer for fixed AppBar */}
      {/* Main grows to push footer down */}
      <Box component="main" sx={{ flexGrow: 1 }}>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />

          {/* Protected */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crm"
            element={
              <ProtectedRoute>
                <CRM />
              </ProtectedRoute>
            }
          />
          <Route
            path="/material"
            element={
              <ProtectedRoute>
                <Material />
              </ProtectedRoute>
            }
          />
          <Route
            path="/exhibitions"
            element={
              <ProtectedRoute>
                <Exhibitions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminBranding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/branding"
            element={
              <ProtectedRoute>
                <AdminBranding />
              </ProtectedRoute>
            }
          />

          {/* 404 → home (or choose a NotFound page) */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
      <Footer brand="React + MUI Auth" />
    </Box>
  );
}

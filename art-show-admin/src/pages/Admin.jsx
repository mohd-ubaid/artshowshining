// src/pages/Admin.jsx
import * as React from 'react';
import {
  Box,
  Container,
  Tabs,
  Tab,
  Typography,
  Paper,
  Stack,
  TextField,
  Button,
  Alert,
  Grid,
} from '@mui/material';

// ---- helpers ----
const BRAND_KEY = 'app.branding.v2';
const SHOP_KEY = 'app.shopify.v1';

const DEFAULT_BRAND = {
  logoUrl: '',
  colors: {
    primary: '#6750A4',
    secondary: '#386A20',
    background: '#0F1115',
    text: '#E6E9F0',
  },
};

function a11yProps(index) {
  return {
    id: `admin-tab-${index}`,
    'aria-controls': `admin-tabpanel-${index}`,
  };
}
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}
function readFileAsDataURL(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}
function applyCssVars(colors) {
  const r = document.documentElement;
  r.style.setProperty('--brand-primary', colors.primary);
  r.style.setProperty('--brand-secondary', colors.secondary);
  r.style.setProperty('--brand-bg', colors.background);
  r.style.setProperty('--brand-text', colors.text);
}

export default function Admin() {
  const [tab, setTab] = React.useState(0);

  // ---------- BRANDING (logo + 4 colors) ----------
  const [brand, setBrand] = React.useState(() => {
    try {
      const raw = localStorage.getItem(BRAND_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_BRAND;
    } catch {
      return DEFAULT_BRAND;
    }
  });

  React.useEffect(() => {
    applyCssVars(brand.colors);
  }, []); // apply on mount

  const setColor = (k) => (e) =>
    setBrand((b) => ({ ...b, colors: { ...b.colors, [k]: e.target.value } }));

  const onLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataURL(file); // store inline for easy persistence
    setBrand((b) => ({ ...b, logoUrl: dataUrl }));
  };

  const applyBrand = () => {
    applyCssVars(brand.colors);
    localStorage.setItem(BRAND_KEY, JSON.stringify(brand));
  };

  const resetBrand = () => {
    setBrand(DEFAULT_BRAND);
    applyCssVars(DEFAULT_BRAND.colors);
    localStorage.setItem(BRAND_KEY, JSON.stringify(DEFAULT_BRAND));
  };

  // ---------- SHOPIFY (local only) ----------
  const [shop, setShop] = React.useState(() => {
    try {
      const raw = localStorage.getItem(SHOP_KEY);
      return raw
        ? JSON.parse(raw)
        : {
            shopDomain: '',
            apiKey: '',
            accessToken: '',
            storefrontToken: '',
            webhookSecret: '',
          };
    } catch {
      return {
        shopDomain: '',
        apiKey: '',
        accessToken: '',
        storefrontToken: '',
        webhookSecret: '',
      };
    }
  });
  const updShop = (k) => (e) => setShop((s) => ({ ...s, [k]: e.target.value }));
  const saveShop = () => localStorage.setItem(SHOP_KEY, JSON.stringify(shop));
  const resetShop = () => {
    localStorage.removeItem(SHOP_KEY);
    setShop({
      shopDomain: '',
      apiKey: '',
      accessToken: '',
      storefrontToken: '',
      webhookSecret: '',
    });
  };

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Admin
      </Typography>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          allowScrollButtonsMobile
        >
          <Tab label="Branding" {...a11yProps(0)} />
          <Tab label="Shopify Settings" {...a11yProps(1)} />
        </Tabs>

        {/* Branding Tab */}
        <TabPanel value={tab} index={0}>
          <Stack spacing={3}>
            <Alert severity="info">
              Upload your logo and choose <strong>4 brand colors</strong>. Click{' '}
              <strong>Apply</strong> to save and update the app.
            </Alert>

            {/* Logo */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Logo
              </Typography>
              <Box
                sx={{
                  p: 2,
                  border: '1px dashed',
                  borderColor: 'divider',
                  borderRadius: 2,
                  display: 'grid',
                  placeItems: 'center',
                  minHeight: 160,
                  bgcolor: 'background.default',
                }}
              >
                {brand.logoUrl ? (
                  <img
                    src={brand.logoUrl}
                    alt="Logo"
                    style={{
                      maxWidth: '100%',
                      maxHeight: 120,
                      objectFit: 'contain',
                    }}
                  />
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No logo uploaded
                  </Typography>
                )}
              </Box>
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                <Button component="label" variant="outlined">
                  Upload
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={onLogoUpload}
                  />
                </Button>
                <Button
                  variant="text"
                  onClick={() => setBrand((b) => ({ ...b, logoUrl: '' }))}
                >
                  Remove
                </Button>
              </Stack>
            </Box>

            {/* Colors */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Colors
              </Typography>
              <Grid container spacing={2}>
                {[
                  ['primary', 'Primary'],
                  ['secondary', 'Secondary'],
                  ['background', 'Background'],
                  ['text', 'Text'],
                ].map(([key, label]) => (
                  <Grid item xs={12} sm={6} md={3} key={key}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <input
                        type="color"
                        value={brand.colors[key]}
                        onChange={setColor(key)}
                        style={{
                          width: 44,
                          height: 44,
                          border: 'none',
                          background: 'transparent',
                          padding: 0,
                          cursor: 'pointer',
                        }}
                        aria-label={`${label} color`}
                      />
                      <TextField
                        size="small"
                        label={label}
                        value={brand.colors[key]}
                        onChange={setColor(key)}
                        fullWidth
                        helperText="Hex color (e.g., #0F1115)"
                      />
                    </Stack>
                  </Grid>
                ))}
              </Grid>
            </Box>

            <Stack direction="row" spacing={1}>
              <Button variant="contained" onClick={applyBrand}>
                Apply
              </Button>
              <Button variant="outlined" onClick={resetBrand}>
                Reset
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  const file = new Blob([JSON.stringify(brand, null, 2)], {
                    type: 'application/json',
                  });
                  const url = URL.createObjectURL(file);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'branding.json';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Download JSON
              </Button>
              <Button component="label" variant="outlined">
                Load JSON
                <input
                  type="file"
                  hidden
                  accept="application/json"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      const text = await f.text();
                      const parsed = JSON.parse(text);
                      setBrand(parsed); // will apply only on Apply to keep UX consistent
                    } catch (err) {
                      console.error('Invalid branding.json', err);
                    }
                  }}
                />
              </Button>
            </Stack>
          </Stack>
        </TabPanel>

        {/* Shopify Settings Tab */}
        <TabPanel value={tab} index={1}>
          <Stack spacing={2}>
            <Alert severity="info">
              Values are stored locally in your browser (
              <code>localStorage</code>). Don’t paste production secrets here.
            </Alert>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Shop Domain"
                placeholder="your-store.myshopify.com"
                value={shop.shopDomain}
                onChange={updShop('shopDomain')}
                fullWidth
              />
              <TextField
                label="Admin API Key"
                value={shop.apiKey}
                onChange={updShop('apiKey')}
                fullWidth
              />
            </Stack>
            <TextField
              label="Admin Access Token"
              value={shop.accessToken}
              onChange={updShop('accessToken')}
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Storefront API Token"
                value={shop.storefrontToken}
                onChange={updShop('storefrontToken')}
                fullWidth
              />
              <TextField
                label="Webhook Secret"
                value={shop.webhookSecret}
                onChange={updShop('webhookSecret')}
                fullWidth
              />
            </Stack>

            <Stack direction="row" spacing={1}>
              <Button variant="contained" onClick={saveShop}>
                Save
              </Button>
              <Button variant="outlined" onClick={resetShop}>
                Reset
              </Button>
            </Stack>
          </Stack>
        </TabPanel>
      </Paper>
    </Container>
  );
}

import * as React from 'react';
import {
  Box,
  Container,
  Paper,
  Stack,
  Tabs,
  Tab,
  TextField,
  InputAdornment,
  Typography,
  Chip,
  Card,
  CardContent,
  Grid,
  TablePagination,
  Button,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

export default function Exhibitions() {
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState(null);
  const [exhibitions, setExhibitions] = React.useState([]);

  const [statusFilter, setStatusFilter] = React.useState('all'); // all | upcoming | past
  const [query, setQuery] = React.useState('');
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(6);

  // Fetch data
  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/data/exhibitions.json', {
          cache: 'no-store',
        });
        if (!res.ok) throw new Error(`exhibitions.json ${res.status}`);
        const json = await res.json();
        if (alive) setExhibitions(Array.isArray(json) ? json : []);
      } catch (e) {
        if (alive) setErr(e.message || 'Failed to load exhibitions');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // filter by status
  const filteredByStatus = React.useMemo(() => {
    if (statusFilter === 'all') return exhibitions;
    return exhibitions.filter((exh) => exh.status === statusFilter);
  }, [exhibitions, statusFilter]);

  // search
  const normQuery = query.trim().toLowerCase();
  const searched = React.useMemo(() => {
    if (!normQuery) return filteredByStatus;
    return filteredByStatus.filter((exh) => {
      const venue = exh.venue || {};
      const haystack = [
        exh.name,
        exh.description,
        venue.name,
        venue.city,
        venue.country,
        exh.notes,
      ]
        .map((x) => String(x || '').toLowerCase())
        .join(' ');
      return haystack.includes(normQuery);
    });
  }, [filteredByStatus, normQuery]);

  // pagination
  const start = page * rowsPerPage;
  const pageData = searched.slice(start, start + rowsPerPage);

  React.useEffect(() => {
    setPage(0);
  }, [statusFilter, normQuery, rowsPerPage]);

  // view mode for each card (labels)
  const renderCard = (exh) => {
    const venue = exh.venue || {};
    return (
      <Card
        key={exh.id}
        variant="outlined"
        sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      >
        <CardContent sx={{ flexGrow: 1 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="flex-start"
            sx={{ mb: 1 }}
          >
            <Stack spacing={0.5}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {exh.name}
              </Typography>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                flexWrap="wrap"
              >
                <Chip
                  size="small"
                  color={exh.status === 'upcoming' ? 'success' : 'default'}
                  label={exh.status === 'upcoming' ? 'Upcoming' : 'Past'}
                />
                <Typography variant="caption" color="text.secondary">
                  {exh.startDate} → {exh.endDate}
                </Typography>
              </Stack>
            </Stack>
            <Button
              size="small"
              variant="outlined"
              onClick={() => handleEdit(exh)}
            >
              Edit
            </Button>
          </Stack>

          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Description
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ whiteSpace: 'pre-line' }}
            >
              {exh.description || '—'}
            </Typography>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Venue
            </Typography>
            <Typography variant="body2">
              <strong>Location:</strong> {venue.name || '—'} (
              {venue.city || '—'}, {venue.country || '—'})
            </Typography>
            {venue.boothNumber && (
              <Typography variant="body2">
                <strong>Booth:</strong> {venue.boothNumber}
              </Typography>
            )}
            <Typography variant="body2" color="text.secondary">
              {venue.address || ''}
            </Typography>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Artworks
            </Typography>
            {exh.artworks && exh.artworks.length > 0 ? (
              exh.artworks.map((art) => (
                <Typography key={art.artworkId} variant="body2">
                  • {art.title} ({art.medium}, {art.dimensions}, {art.year}){' '}
                  {art.forSale
                    ? `– ${art.price} ${art.currency}`
                    : '– Not for sale'}
                </Typography>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No artworks listed
              </Typography>
            )}
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Checklist
            </Typography>
            {exh.checklist && exh.checklist.length > 0 ? (
              exh.checklist.map((cl, i) => (
                <Typography key={i} variant="body2">
                  {cl.done ? '✅' : '⬜'} {cl.item}
                </Typography>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No checklist items
              </Typography>
            )}
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Marketing
            </Typography>
            <Typography variant="body2">
              <strong>Brochures:</strong>{' '}
              {exh.marketing?.brochures?.needed ?? '—'} copies
            </Typography>
            <Typography variant="body2">
              <strong>Business Cards:</strong>{' '}
              {exh.marketing?.businessCards?.needed ?? '—'} cards
            </Typography>
            <Typography variant="body2">
              <strong>Roll-up Banner:</strong>{' '}
              {exh.marketing?.rollupBanner?.required ? 'Yes' : 'No'}
            </Typography>
            {exh.marketing?.socialCampaign?.hashtags && (
              <Typography variant="body2" color="text.secondary">
                {exh.marketing.socialCampaign.hashtags
                  .map((tag) => `#${tag.replace(/^#/, '')}`)
                  .join(' ')}
              </Typography>
            )}
          </Box>

          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Notes
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ whiteSpace: 'pre-line' }}
            >
              {exh.notes || '—'}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  };

  // placeholder create/edit flow trigger
  const handleCreate = () => {
    // open dialog with empty exhibition form, mode = "create"
    console.log('Create new exhibition');
  };
  const handleEdit = (exh) => {
    // open dialog with exhibition data in editable form, mode = "edit"
    console.log('Edit exhibition', exh.id);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Exhibitions
      </Typography>

      <Paper variant="outlined" sx={{ p: 2 }}>
        {/* Top controls: filter tab, search, create button */}
        <Stack spacing={2} sx={{ mb: 2 }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ md: 'center' }}
            justifyContent="space-between"
          >
            <Tabs
              value={statusFilter}
              onChange={(_, v) => setStatusFilter(v)}
              variant="scrollable"
              allowScrollButtonsMobile
            >
              <Tab value="all" label="All" />
              <Tab value="upcoming" label="Upcoming" />
              <Tab value="past" label="Past" />
            </Tabs>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ sm: 'center' }}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              <TextField
                size="small"
                label="Search exhibitions"
                placeholder="Search by name, city, notes…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: { xs: '100%', sm: 240 } }}
              />
              <Button variant="contained" onClick={handleCreate}>
                Create New
              </Button>
            </Stack>
          </Stack>
        </Stack>

        {/* Results */}
        {loading ? (
          <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
            <Typography variant="body2" color="text.secondary">
              Loading exhibitions…
            </Typography>
          </Box>
        ) : err ? (
          <Box sx={{ color: 'error.main', py: 2 }}>{err}</Box>
        ) : (
          <>
            {pageData.length === 0 ? (
              <Paper
                variant="outlined"
                sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}
              >
                No exhibitions found.
              </Paper>
            ) : (
              <Grid container spacing={2}>
                {pageData.map(renderCard)}
              </Grid>
            )}

            <TablePagination
              component="div"
              count={searched.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) =>
                setRowsPerPage(parseInt(e.target.value, 10))
              }
              rowsPerPageOptions={[3, 6, 12]}
            />
          </>
        )}
      </Paper>
    </Container>
  );
}

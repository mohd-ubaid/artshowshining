import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  Container,
  Grid,
  Pagination,
  Stack,
  TextField,
  Typography,
  InputAdornment,
  Button,
} from '@mui/material';
import CreateArtworkDialog from '../components/CreateArtworkDialog.jsx';
import SearchIcon from '@mui/icons-material/Search';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import StraightenIcon from '@mui/icons-material/Straighten';
import BrushIcon from '@mui/icons-material/Brush';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AddIcon from '@mui/icons-material/Add';
import { api } from '../lib/api';
import { stripHtml } from '../lib/stripHtml';

const PAGE_SIZE = 8; // cards per page
const DEBOUNCE_MS = 350;

export default function Home() {
  const [items, setItems] = useState([]); // current page items
  const [total, setTotal] = useState(0); // total results from API
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null); // full record when editing

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [query]);

  // Reset to first page on new (debounced) search
  useEffect(() => setPage(1), [debouncedQuery]);

  // Fetch from API when page or debounced query changes
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const res = await api.list('ArtWork/GetAll', {
          page,
          pageSize: PAGE_SIZE,
          search: debouncedQuery || undefined,
          sort: 'createdAt:desc',
        });
        if (!cancelled) {
          setItems(res || []);
          setTotal(res ? res.length : 0);
        }
      } catch (e) {
        // Optional: surface a toast/snackbar
        if (!cancelled) {
          setItems([]);
          setTotal(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [page, debouncedQuery]);

  // Save handler from dialog: call common api.save and refetch current page
  const handleSave = async (item /*, { mode } */) => {
    //save the item
    const myVideos = JSON.stringify(item.videos);
    const { image, gallery, videos, imageFile, ...onlyData } = item;

    const newPayload = {
      ...onlyData,
      myVideos: myVideos, // overwrite original videos
    };
    const savedItem = await api.post('ArtWork/AddUpdate', newPayload);
    if (item.imageFile instanceof File) {
      //only if the file is uploaded...
      console.log('Uploading first image');
      const fd = new FormData();
      fd.append('filetoupload', item.imageFile, item.imageName); // <-- MUST match parameter name
      //upload image
      const savedImage = await api.post(
        `FileUpload/UploadFile/${savedItem.id}/artwork`,
        fd
      );
      const afterUpload = { id: savedItem.id, image: savedImage.file.url };
      await api.post('ArtWork/AddUpdate', afterUpload);
      console.log('First image Uploaded');
    }
    if (item.id !== '-1' && item.gallery?.length > 0) {
      console.log('Uploading images from gallery');
      const fd = new FormData();
      const fileDesc = [];
      item.gallery.forEach((g, index) => {
        if (!g.file) {
          console.warn('Skipping gallery item without file:', g);
          return;
        }
        // 1) File itself
        const ext = g.file.name.split('.').pop().toLowerCase();
        const filename = `${savedItem.id}_image_${index}.${ext}`;
        fd.append('filestoupload', g.file, filename);
        // 2) Description (separate field, same order as files)
        fileDesc[index] = g.desc ?? '';
      });
      if (fileDesc.length > 0) {
        await api.post(
          `FileUpload/UploadFiles/${savedItem.id}/artwork/${fileDesc}`,
          fd
        );
        console.log('Images from gallery uploaded');
      }
    }

    const res = await api.list('ArtWork/GetAll', {
      page,
      pageSize: PAGE_SIZE,
      search: debouncedQuery || undefined,
      sort: 'createdAt:desc',
    });
    setItems(res.items || []);
    setTotal(res.total ?? (res.items ? res.items.length : 0));
  };

  // Total pages from API total
  const totalPages = Math.max(1, Math.ceil((total || 0) / PAGE_SIZE));

  // Show result count text
  const resultText = useMemo(() => {
    if (loading) return 'Loading…';
    return `${total} result${total === 1 ? '' : 's'}`;
  }, [total, loading]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Search + Actions */}
      <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Grid item xs={12} md={8} sx={{ width: { xs: '100%', md: '75%' } }}>
          <TextField
            placeholder="Search artworks by title, medium, year…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Grid>

        <Grid
          item
          xs={8}
          md={8}
          sx={{
            display: 'flex',
            gap: 2,
            justifyContent: { xs: 'flex-start', md: 'flex-end' },
            alignItems: 'center',
          }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ whiteSpace: 'nowrap' }}
          >
            {resultText}
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ flexShrink: 0 }}
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
            disabled={loading}
          >
            Create New
          </Button>
        </Grid>
      </Grid>

      {/* Grid of cards */}
      <Grid container spacing={3}>
        <Box
          sx={{
            display: 'grid',
            gap: 3,
            gridTemplateColumns: {
              xs: 'repeat(1, 1fr)',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)',
              xl: 'repeat(5, 1fr)',
            },
          }}
        >
          {items.map((a) => {
            const key = a._id || a.id;
            const cover =
              a.image ||
              (Array.isArray(a.images) ? a.images[0] : undefined) ||
              '/placeholder.jpg';
            return (
              <Card
                key={key}
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  opacity: loading ? 0.7 : 1,
                }}
              >
                <CardActionArea
                  onClick={() => {
                    setEditing(a);
                    setDialogOpen(true);
                  }}
                >
                  <CardMedia
                    component="img"
                    image={cover}
                    alt={a.title}
                    sx={{ aspectRatio: '3 / 2', objectFit: 'cover' }}
                  />
                  <CardContent>
                    <Typography
                      variant="h6"
                      gutterBottom
                      noWrap
                      title={a.title}
                    >
                      {a.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        minHeight: 44,
                      }}
                      title={stripHtml(a.description)}
                    >
                      {stripHtml(a.description)}
                    </Typography>

                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ mt: 1 }}
                      flexWrap="wrap"
                      useFlexGap
                    >
                      {!!a.year && (
                        <Chip
                          size="small"
                          icon={<CalendarTodayIcon />}
                          label={a.year}
                          variant="outlined"
                        />
                      )}
                      {!!a.dimensions && (
                        <Chip
                          size="small"
                          icon={<StraightenIcon />}
                          label={a.dimensions}
                          variant="outlined"
                        />
                      )}
                      {!!a.medium && (
                        <Chip
                          size="small"
                          icon={<BrushIcon />}
                          label={a.medium}
                          variant="outlined"
                        />
                      )}
                      {!!a.hits && (
                        <Chip
                          size="small"
                          icon={<VisibilityIcon />}
                          label={a.hits}
                          variant="outlined"
                        />
                      )}
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            );
          })}
        </Box>

        {/* Empty state */}
        {!loading && items.length === 0 && (
          <Grid item xs={12}>
            <Box
              sx={{
                p: 6,
                textAlign: 'center',
                border: (t) => `1px dashed ${t.palette.divider}`,
                borderRadius: 2,
              }}
            >
              <Typography variant="h6" gutterBottom>
                No artworks found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try a different search term.
              </Typography>
            </Box>
          </Grid>
        )}
      </Grid>

      {/* Pagination */}
      {totalPages > 1 && (
        <Stack alignItems="center" sx={{ mt: 4 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, p) => setPage(p)}
            variant="outlined"
            shape="rounded"
            disabled={loading}
          />
        </Stack>
      )}

      <CreateArtworkDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={async (item, meta) => {
          try {
            await handleSave(item, meta);
            setDialogOpen(false);
          } catch (e) {
            // Optional: show error
          }
        }}
        initialItem={editing}
      />
    </Container>
  );
}

// src/components/CreateArtworkDialog.jsx
import React, { useMemo, useState, useEffect } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  Tab,
  TextField,
  Typography,
  FormControlLabel,
  Card,
  CardContent,
  CardMedia,
  Tooltip,
  Select,
  Paper,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import { Tabs } from '@mui/material';
import ReactQuill from 'react-quill';
import QRCode from 'qrcode';

function fileToObjectURL(file) {
  return URL.createObjectURL(file);
}
function moveItem(arr, from, to) {
  if (to < 0 || to >= arr.length) return arr;
  const copy = arr.slice();
  const [it] = copy.splice(from, 1);
  copy.splice(to, 0, it);
  return copy;
}
function youtubeThumb(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com')) {
      const id = u.searchParams.get('v');
      if (id) return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
    }
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '');
      if (id) return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
    }
  } catch {}
  return null;
}

export default function CreateArtworkDialog({
  open,
  onClose,
  onSave,
  initialItem = null,
}) {
  // ✅ Treat as "edit" only if we actually have an item (id/_id optional)
  const isEdit = Boolean(initialItem);

  const [tab, setTab] = useState(0);

  useEffect(() => {
    if (open) setTab(0);
  }, [open]);

  const [form, setForm] = useState({
    title: '',
    description: '',
    year: '',
    image: '',
    imageName: '',
    imageFile: null,
    dimensions: '',
    medium: '',
    category: 'Painting',
    price: '',
    currency: 'AED',
    availability: 'For Sale',
    tags: '',
    orientation: 'Portrait',
    weightKg: '',
    sku: '',
    visibility: 'Public',
    certificate: true,
    framed: false,
    gallery: [],
    videos: [],
  });

  const iframeRef = React.useRef(null);
  // ---------- Preview (unchanged) ----------
  const DEVICES = [
    { id: 'iphone-se', label: 'iPhone SE (2nd)', w: 375, h: 667 },
    { id: 'iphone-14-pro', label: 'iPhone 14 Pro', w: 393, h: 852 },
    { id: 'pixel-7', label: 'Pixel 7', w: 412, h: 915 },
    { id: 'galaxy-s22', label: 'Galaxy S22', w: 360, h: 780 },
    { id: 'iphone-15-plus', label: 'iPhone 15 Plus', w: 430, h: 932 },
  ];
  const [previewDevice, setPreviewDevice] = React.useState(DEVICES[1].id);
  const qrCanvasRef = React.useRef(null);
  const lastEncodedRef = React.useRef('');
  const PREVIEW_URL = `${import.meta.env.VITE_BASE_URL}/view.html?id=${
    initialItem ? initialItem.id : ''
  }`;
  const QR_URL = PREVIEW_URL;

  const injectTinyScroll = React.useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    let doc;
    try {
      doc = iframe.contentDocument || iframe.contentWindow?.document;
    } catch {
      return;
    }
    if (!doc) return;

    const style = doc.createElement('style');
    style.id = 'tiny-scroll-style';
    style.textContent = `
      html { scrollbar-width: thin; scrollbar-color: rgba(255,255,255,.35) transparent; }
      ::-webkit-scrollbar { width: 6px; height: 6px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: rgba(255,255,255,.35); border-radius: 8px; }
      ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,.55); }
      body { scrollbar-gutter: stable both-edges; }
    `;
    doc.getElementById('tiny-scroll-style')?.remove();
    doc.head.appendChild(style);
  }, []);

  const renderQR = React.useCallback(async () => {
    const url = QR_URL;
    const canvas = qrCanvasRef.current;
    if (!url || !canvas) return;
    try {
      await QRCode.toCanvas(canvas, url, {
        width: 240,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: { dark: '#000000', light: '#00000000' },
      });
      lastEncodedRef.current = url;
    } catch (err) {
      console.error('QR render error:', err);
    }
  }, [QR_URL]);

  const normalizeUrl = (u) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);

  const deviceDims = React.useMemo(() => {
    const d = DEVICES.find((x) => x.id === previewDevice) || DEVICES[0];
    return { w: d.w, h: d.h };
  }, [previewDevice]);

  // ---------- Populate form for edit or reset on create ----------
  useEffect(() => {
    if (!open) return;

    if (isEdit && initialItem) {
      setForm({
        id: initialItem.id || initialItem._id || '',
        image: initialItem.image || '',
        imageName: initialItem.imageName || '', // <-- show the file name in the form
        imageFile: null,
        title: initialItem.title || '',
        description: initialItem.description || '',
        year: initialItem.year ?? '',
        dimensions: initialItem.dimensions || '',
        medium: initialItem.medium || '',
        category: initialItem.category || 'Painting',
        price: initialItem.price ?? '',
        currency: initialItem.currency || 'AED',
        availability: initialItem.availability || 'For Sale',
        tags: Array.isArray(initialItem.tags)
          ? initialItem.tags.join(', ')
          : initialItem.tags || '',
        orientation: initialItem.orientation || 'Portrait',
        weightKg: initialItem.weightKg ?? '',
        sku: initialItem.sku || '',
        visibility: initialItem.visibility || 'Public',
        certificate: initialItem.certificate ?? true,
        framed: initialItem.framed ?? false,
        gallery: (initialItem.gallery || []).map((g) => ({
          url: g.url,
          desc: g.desc || '',
        })),
        videos: (initialItem.videos || []).map((v) => ({
          url: v.url,
          thumb: v.thumb || youtubeThumb(v.url),
          desc: v.desc || '',
        })),
      });
    } else {
      // Creating new — reset and force tab to "Information"
      setForm((f) => ({
        ...f,
        id: '',
        title: '',
        description: '',
        year: '',
        image: '',
        imageName: '',
        imageFile: null,
        gallery: [],
        videos: [],
      }));
      setTab(0);
    }
  }, [open, isEdit, initialItem]);

  /*
  React.useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => renderQR());
    return () => cancelAnimationFrame(id);
  }, [open, renderQR]);
  */

  // ---------- Quill ----------
  const quillModules = {
    toolbar: [
      [{ font: [] }, { size: [] }],
      ['bold', 'italic', 'underline'],
      [{ color: [] }, { background: [] }],
      [{ align: [] }],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['clean'],
    ],
  };
  const quillFormats = [
    'font',
    'size',
    'bold',
    'italic',
    'underline',
    'color',
    'background',
    'align',
    'list',
    'bullet',
  ];

  const handleChange = (key) => (e) => {
    const val =
      e?.target?.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: val }));
  };

  // ---------- Upload handlers ----------
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // cleanup old object URL if any
    setForm((prev) => {
      if (prev.image && prev.image.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(prev.image);
        } catch {}
      }
      const url = URL.createObjectURL(file);
      return {
        ...prev,
        image: url, // preview
        imageFile: file, // original file for upload
        imageName: file.name, // <-- filename for the UI
      };
    });
  };

  const updateGalleryDesc = (idx, desc) => {
    setForm((f) => {
      const g = f.gallery.slice();
      g[idx] = { ...g[idx], desc };
      return { ...f, gallery: g };
    });
  };
  const handleGalleryUpload = (e) => {
    const files = Array.from(e.target.files || []);

    const items = files.map((file) => ({
      url: fileToObjectURL(file), // for preview
      file, // actual File object
      desc: '', // user editable
    }));
    setForm((f) => ({ ...f, gallery: [...f.gallery, ...items] }));
  };

  const moveGallery = (idx, dir) => {
    setForm((f) => ({ ...f, gallery: moveItem(f.gallery, idx, idx + dir) }));
  };
  const deleteGallery = (idx) => {
    setForm((f) => {
      const g = f.gallery.slice();
      g.splice(idx, 1);
      return { ...f, gallery: g };
    });
  };

  const [videoInput, setVideoInput] = useState('');
  const addVideoUrl = () => {
    const urls = videoInput
      .split(/[\s,]+/)
      .map((v) => v.trim())
      .filter(Boolean);
    if (!urls.length) return;
    const items = urls.map((u) => ({
      url: u,
      thumb: youtubeThumb(u),
      desc: '',
    }));
    setForm((f) => ({ ...f, videos: [...f.videos, ...items] }));
    setVideoInput('');
  };
  const updateVideoDesc = (idx, desc) => {
    setForm((f) => {
      const v = f.videos.slice();
      v[idx] = { ...v[idx], desc };
      return { ...f, videos: v };
    });
  };
  const moveVideo = (idx, dir) => {
    setForm((f) => ({ ...f, videos: moveItem(f.videos, idx, idx + dir) }));
  };
  const deleteVideo = (idx) => {
    setForm((f) => {
      const v = f.videos.slice();
      v.splice(idx, 1);
      return { ...f, videos: v };
    });
  };

  const handleSubmit = () => {
    if (!form.title) return alert('Please enter the artwork name.');
    if (!form.image) return alert('Please upload a main image.');
    const item = {
      id: form.id || '-1',
      image: form.image,
      imageName: form.imageName,
      imageFile: form.imageFile,
      title: form.title,
      description: form.description,
      year: Number(form.year) || '',
      dimensions: form.dimensions,
      medium: form.medium,
      hits: 0,
      price: form.price ? Number(form.price) : null,
      currency: form.currency,
      availability: form.availability,
      tags: form.tags,
      certificate: form.certificate,
      framed: form.framed,
      orientation: form.orientation,
      weightKg: form.weightKg ? Number(form.weightKg) : null,
      sku: form.sku,
      visibility: form.visibility,
      category: form.category,
      gallery: form.gallery,
      videos: form.videos,
    };
    onSave?.(item, { mode: isEdit ? 'edit' : 'create' });
    onClose?.();
  };

  // ---------- NEW: Disable gallery & preview when creating ----------
  const tabsMeta = [
    { label: 'Information', disabled: false },
    { label: 'Image Gallery', disabled: !isEdit },
    { label: 'Video Gallery', disabled: !isEdit },
    { label: 'Preview', disabled: !isEdit },
  ];

  const handleTabChange = (_e, next) => {
    if (tabsMeta[next]?.disabled) return; // block navigation to disabled tabs
    if (next === 3) {
      const id = requestAnimationFrame(() => renderQR());
    }
    setTab(next);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle>
        {isEdit ? 'Edit Artwork' : 'Create New Artwork'}
        <IconButton
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ pt: 1 }}>
        <Tabs
          value={tab}
          onChange={handleTabChange}
          variant="scrollable"
          allowScrollButtonsMobile
        >
          {tabsMeta.map((t, i) => (
            <Tab key={t.label} label={t.label} disabled={t.disabled} />
          ))}
        </Tabs>

        {/* Small hint when creating */}
        {!isEdit && tab === 0 && (
          <Paper
            elevation={0}
            sx={{
              mt: 2,
              mb: 1,
              p: 1.5,
              border: (th) => `1px dashed ${th.palette.divider}`,
              color: 'text.secondary',
              fontSize: 13,
            }}
          >
            Save the artwork first to enable <b>Image Gallery</b>,{' '}
            <b>Video Gallery</b>, and <b>Preview</b>.
          </Paper>
        )}

        {/* ===== Information Tab ===== */}
        {tab === 0 && (
          <Box sx={{ mt: 2 }}>
            {/* ... (unchanged Information tab content) ... */}

            <Grid container spacing={2} sx={{ width: '100%' }}>
              {/* Row 1: two columns (50% + 50%) */}
              <Grid item xs={12} md={6} sx={{ width: '48%' }}>
                <Stack spacing={2}>
                  <TextField
                    label="Name of the artwork"
                    value={form.title}
                    onChange={handleChange('title')}
                    fullWidth
                    required
                  />
                  <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                    Description
                  </Typography>
                  <ReactQuill
                    theme="snow"
                    value={form.description}
                    onChange={(html) =>
                      setForm((f) => ({ ...f, description: html }))
                    }
                    modules={quillModules}
                    formats={quillFormats}
                    style={{ height: 200 }}
                  />
                  <Box sx={{ height: 50 }} /> {/* small spacer under editor */}
                </Stack>
              </Grid>

              <Grid item xs={12} md={6} sx={{ width: '48%' }}>
                <Stack spacing={1}>
                  <Button
                    component="label"
                    variant="outlined"
                    startIcon={<UploadFileIcon />}
                  >
                    Upload Image
                    <input
                      hidden
                      accept="image/*"
                      type="file"
                      onChange={handleImageUpload}
                    />
                  </Button>
                  {form.image ? (
                    <Box
                      component="img"
                      src={form.image}
                      alt="preview"
                      sx={{
                        width: '100%',
                        borderRadius: 1,
                        border: (t) => `1px solid ${t.palette.divider}`,
                        objectFit: 'cover',
                        maxHeight: 360,
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        height: 200,
                        borderRadius: 1,
                        border: (t) => `1px dashed ${t.palette.divider}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'text.secondary',
                      }}
                    >
                      No image selected
                    </Box>
                  )}
                </Stack>
              </Grid>

              <Grid item xs={12} md={6} sx={{ width: '48%' }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4} sx={{ width: '30%' }}>
                    <TextField
                      label="Year"
                      value={form.year}
                      onChange={handleChange('year')}
                      type="number"
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} md={4} sx={{ width: '30%' }}>
                    <TextField
                      label="Dimensions (e.g., 80 × 60 cm)"
                      value={form.dimensions}
                      onChange={handleChange('dimensions')}
                      fullWidth
                    />
                  </Grid>

                  <Grid item xs={12} md={4} sx={{ width: '30%' }}>
                    <TextField
                      label="Category"
                      value={form.category}
                      onChange={handleChange('category')}
                      select
                      fullWidth
                    >
                      <MenuItem value="Painting">Painting</MenuItem>
                      <MenuItem value="Sculpture">Sculpture</MenuItem>
                      <MenuItem value="Resin">Resin</MenuItem>
                      <MenuItem value="Mixed Media">Mixed Media</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </TextField>
                  </Grid>
                </Grid>
              </Grid>

              {/* Row 2: merged columns with price/currency/availability */}
              <Grid item xs={12} sx={{ width: '100%' }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4} sx={{ width: '23%' }}>
                    <TextField
                      label="Price"
                      value={form.price}
                      onChange={handleChange('price')}
                      type="number"
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} md={4} sx={{ width: '23%' }}>
                    <TextField
                      label="Currency"
                      value={form.currency}
                      onChange={handleChange('currency')}
                      select
                      fullWidth
                    >
                      <MenuItem value="AED">AED</MenuItem>
                      <MenuItem value="USD">USD</MenuItem>
                      <MenuItem value="EUR">EUR</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={4} sx={{ width: '23%' }}>
                    <TextField
                      label="Availability"
                      value={form.availability}
                      onChange={handleChange('availability')}
                      select
                      fullWidth
                    >
                      <MenuItem value="For Sale">For Sale</MenuItem>
                      <MenuItem value="Not For Sale">Not For Sale</MenuItem>
                      <MenuItem value="Sold">Sold</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={6} sx={{ width: '23%' }}>
                    <TextField
                      label="SKU / Inventory Code"
                      value={form.sku}
                      onChange={handleChange('sku')}
                      fullWidth
                    />
                  </Grid>
                </Grid>
              </Grid>

              {/* Row 3: remaining options */}
              <Grid item xs={12}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      label="Art Medium (e.g., Oil on canvas)"
                      value={form.medium}
                      onChange={handleChange('medium')}
                      fullWidth
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      label="Tags (comma separated)"
                      value={form.tags}
                      onChange={handleChange('tags')}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      label="Orientation"
                      value={form.orientation}
                      onChange={handleChange('orientation')}
                      select
                      fullWidth
                    >
                      <MenuItem value="Portrait">Portrait</MenuItem>
                      <MenuItem value="Landscape">Landscape</MenuItem>
                      <MenuItem value="Square">Square</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      label="Weight (kg)"
                      value={form.weightKg}
                      onChange={handleChange('weightKg')}
                      type="number"
                      fullWidth
                    />
                  </Grid>

                  <Grid item sx={{ height: '100%' }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <TextField
                        label="Visibility"
                        value={form.visibility}
                        onChange={handleChange('visibility')}
                        sx={{ height: '30%' }}
                        select
                        fullWidth
                      >
                        <MenuItem value="Public">Public</MenuItem>
                        <MenuItem value="Private">Private</MenuItem>
                      </TextField>
                      <FormControlLabel
                        sx={{ height: '30%' }}
                        control={
                          <Checkbox
                            checked={form.certificate}
                            onChange={handleChange('certificate')}
                          />
                        }
                        label="Certificate of Authenticity"
                      />
                      <FormControlLabel
                        sx={{ height: '30%' }}
                        control={
                          <Checkbox
                            checked={form.framed}
                            onChange={handleChange('framed')}
                          />
                        }
                        label="Framed"
                      />
                    </Stack>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Box>
        )}
        {/* ===== Image Gallery Tab ===== */}
        {/* ===== Image Gallery Tab ===== */}
        {tab === 1 && (
          <Box sx={{ mt: 2 }}>
            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
              sx={{ mb: 2 }}
            >
              <Button
                component="label"
                variant="outlined"
                startIcon={<AddPhotoAlternateIcon />}
              >
                Add Images
                <input
                  hidden
                  accept="image/*"
                  type="file"
                  multiple
                  onChange={handleGalleryUpload}
                />
              </Button>
              <Typography variant="body2" color="text.secondary">
                {form.gallery.length} image
                {form.gallery.length !== 1 ? 's' : ''}
              </Typography>
            </Stack>

            <Grid container spacing={2}>
              {form.gallery.map((g, idx) => (
                <Grid
                  item
                  key={g.url}
                  xs={6} // 2 per row on phones
                  sm={6}
                  md={3} // 4 per row from md and up (12 / 3 = 4 items)
                  lg={3}
                  xl={3}
                >
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    {/* Square, equal-size thumbnail area */}
                    <Box
                      sx={{
                        position: 'relative',
                        width: '100%',
                        pt: '100%', // 1:1 square; change to "75%" for 4:3 if you prefer
                        overflow: 'hidden',
                        borderRadius: 1,
                        border: (t) => `1px solid ${t.palette.divider}`,
                      }}
                    >
                      <Box
                        component="img"
                        src={g.url}
                        alt=""
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover', // crop to fill equally
                        }}
                      />
                    </Box>

                    <CardContent sx={{ flexGrow: 1 }}>
                      <TextField
                        label="Description"
                        value={g.desc}
                        onChange={(e) => updateGalleryDesc(idx, e.target.value)}
                        fullWidth
                        size="small"
                      />
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ mt: 1 }}
                        justifyContent="space-between"
                      >
                        <Stack direction="row" spacing={1}>
                          <Tooltip title="Move left">
                            <span>
                              <IconButton
                                size="small"
                                onClick={() => moveGallery(idx, -1)}
                                disabled={idx === 0}
                              >
                                <ArrowBackIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                          <Tooltip title="Move right">
                            <span>
                              <IconButton
                                size="small"
                                onClick={() => moveGallery(idx, +1)}
                                disabled={idx === form.gallery.length - 1}
                              >
                                <ArrowForwardIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                        <Tooltip title="Delete">
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => deleteGallery(idx)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}

              {form.gallery.length === 0 && (
                <Grid item xs={12}>
                  <Box
                    sx={{
                      p: 6,
                      textAlign: 'center',
                      border: (t) => `1px dashed ${t.palette.divider}`,
                      borderRadius: 2,
                      color: 'text.secondary',
                    }}
                  >
                    No images yet. Use “Add Images” to upload.
                  </Box>
                </Grid>
              )}
            </Grid>
          </Box>
        )}
        {/* ===== Video Gallery Tab ===== */}
        {tab === 2 && (
          <Box sx={{ mt: 2 }}>
            <Stack spacing={2} sx={{ mb: 2 }}>
              <TextField
                label="Add video URLs (YouTube/Vimeo), separated by comma or space"
                value={videoInput}
                onChange={(e) => setVideoInput(e.target.value)}
                fullWidth
              />
              <Button
                variant="outlined"
                startIcon={<VideoLibraryIcon />}
                onClick={addVideoUrl}
              >
                Add Videos
              </Button>
              <Typography variant="body2" color="text.secondary">
                {form.videos.length} video{form.videos.length !== 1 ? 's' : ''}
              </Typography>
            </Stack>

            <Grid container spacing={2}>
              {form.videos.map((v, idx) => (
                <Grid item key={idx} xs={12} sm={6} md={4} lg={3}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    {v.thumb ? (
                      <CardMedia
                        component="img"
                        image={v.thumb}
                        alt=""
                        sx={{ aspectRatio: '16/9', objectFit: 'cover' }}
                      />
                    ) : (
                      <Box
                        sx={{
                          aspectRatio: '16/9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: 'action.hover',
                          color: 'text.secondary',
                        }}
                      >
                        <Stack alignItems="center" spacing={1}>
                          <VideoLibraryIcon />
                          <Typography
                            variant="caption"
                            sx={{ px: 1, textAlign: 'center' }}
                          >
                            {v.url}
                          </Typography>
                        </Stack>
                      </Box>
                    )}

                    <CardContent sx={{ flexGrow: 1 }}>
                      <TextField
                        label="Description"
                        value={v.desc}
                        onChange={(e) => updateVideoDesc(idx, e.target.value)}
                        fullWidth
                        size="small"
                        sx={{ mb: 1 }}
                      />
                      <TextField
                        label="Video URL"
                        value={v.url}
                        onChange={(e) => {
                          const newUrl = e.target.value;
                          setForm((f) => {
                            const vs = f.videos.slice();
                            vs[idx] = {
                              ...vs[idx],
                              url: newUrl,
                              thumb: youtubeThumb(newUrl),
                            };
                            return { ...f, videos: vs };
                          });
                        }}
                        fullWidth
                        size="small"
                      />

                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ mt: 1 }}
                        justifyContent="space-between"
                      >
                        <Stack direction="row" spacing={1}>
                          <Tooltip title="Move left">
                            <span>
                              <IconButton
                                size="small"
                                onClick={() => moveVideo(idx, -1)}
                                disabled={idx === 0}
                              >
                                <ArrowBackIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                          <Tooltip title="Move right">
                            <span>
                              <IconButton
                                size="small"
                                onClick={() => moveVideo(idx, +1)}
                                disabled={idx === form.videos.length - 1}
                              >
                                <ArrowForwardIcon fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                        <Tooltip title="Delete">
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => deleteVideo(idx)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}

              {form.videos.length === 0 && (
                <Grid item xs={12}>
                  <Box
                    sx={{
                      p: 6,
                      textAlign: 'center',
                      border: (t) => `1px dashed ${t.palette.divider}`,
                      borderRadius: 2,
                      color: 'text.secondary',
                    }}
                  >
                    No videos yet. Paste URLs and click “Add Videos”.
                  </Box>
                </Grid>
              )}
            </Grid>
          </Box>
        )}

        {tab === 3 && (
          <Box sx={{ mt: 2 }}>
            {/* controls (unchanged) */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems="center"
            >
              <Select
                size="small"
                value={previewDevice}
                onChange={(e) => setPreviewDevice(e.target.value)}
                sx={{ minWidth: 240 }}
              >
                {DEVICES.map((d) => (
                  <MenuItem key={d.id} value={d.id}>
                    {d.label} ({d.w}×{d.h})
                  </MenuItem>
                ))}
              </Select>
              <Typography variant="body2" color="text.secondary">
                Portrait · 100% scale
              </Typography>
            </Stack>

            {/* two-column area */}
            <Box
              sx={{
                mt: 2,
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                gap: 2,
                alignItems: 'start',
              }}
            >
              {/* LEFT: phone frame + iframe */}
              <Box sx={{ display: 'grid', placeItems: 'center', p: 2 }}>
                <Box
                  sx={{
                    position: 'relative',
                    width: `${deviceDims.w}px`,
                    height: `${deviceDims.h}px`,
                    borderRadius: '22px',
                    boxShadow: (theme) => `
            0 8px 30px rgba(0,0,0,.35),
            0 0 0 8px ${
              theme.palette.mode === 'dark'
                ? 'rgba(255,255,255,.08)'
                : 'rgba(0,0,0,.06)'
            },
            inset 0 0 0 1px rgba(0,0,0,.25)
          `,
                    background: '#000',
                    overflow: 'hidden',
                  }}
                >
                  <iframe
                    ref={iframeRef}
                    title="Phone Preview"
                    src={normalizeUrl(PREVIEW_URL)}
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                    onLoad={injectTinyScroll}
                    style={{
                      border: 0,
                      width: '100%',
                      height: '100%',
                      background: '#000',
                      display: 'block',
                    }}
                  />
                </Box>
              </Box>

              {/* RIGHT: blank column */}
              {/* RIGHT: QR code for the URL */}
              <Box
                sx={{
                  p: 2,
                  minHeight: `${deviceDims.h}px`,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'grid',
                }}
              >
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    You can download this QR code for your reference, place this
                    next to your art-work.
                  </Typography>

                  {/* QR Canvas */}
                  <canvas
                    ref={qrCanvasRef}
                    sz={{
                      p: 2,
                      borderRadius: 2,
                      border: '1px solid',
                      display: 'grid',
                    }}
                    width={360}
                    height={360}
                    style={{ display: 'block', margin: '0 auto' }}
                  />
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
//TODO: Check why on first load the QR code is not generating

import * as React from 'react';
import {
  Box,
  Container,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  TextField,
  InputAdornment,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  MenuItem,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

export default function Materials() {
  const [materials, setMaterials] = React.useState([]);
  const [search, setSearch] = React.useState('');
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(8);

  // dialog state
  const [openDlg, setOpenDlg] = React.useState(false);
  const [mode, setMode] = React.useState('create'); // "create" | "edit"
  const [draft, setDraft] = React.useState(emptyMaterial());

  React.useEffect(() => {
    fetch('/data/materials.json')
      .then((res) => res.json())
      .then((json) => {
        setMaterials(Array.isArray(json) ? json : []);
      })
      .catch((err) => console.error('Error loading materials:', err));
  }, []);

  // helper: blank material template
  function emptyMaterial() {
    return {
      id: null,
      name: '',
      category: '',
      quantity: 0,
      unit: 'pcs',
      brand: '',
      supplier: '',
      reorderLevel: 0,
      lastRestocked: new Date().toISOString().slice(0, 10), // yyyy-mm-dd
    };
  }

  // search filter
  const filtered = materials.filter((m) => {
    const q = search.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.brand.toLowerCase().includes(q) ||
      m.supplier.toLowerCase().includes(q)
    );
  });

  // pagination slice
  const paginated = filtered.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  React.useEffect(() => {
    setPage(0);
  }, [search, rowsPerPage]);

  // open create dialog
  const handleCreate = () => {
    setMode('create');
    setDraft(emptyMaterial());
    setOpenDlg(true);
  };

  // open edit dialog
  const handleEdit = (mat) => {
    setMode('edit');
    setDraft({ ...mat });
    setOpenDlg(true);
  };

  // update draft fields
  const setField = (field) => (e) => {
    const value =
      field === 'quantity' || field === 'reorderLevel'
        ? Number(e.target.value)
        : e.target.value;
    setDraft((d) => ({ ...d, [field]: value }));
  };

  // save dialog
  const handleSave = () => {
    if (mode === 'create') {
      // generate next ID
      const nextId =
        materials.length === 0
          ? 1
          : Math.max(...materials.map((m) => Number(m.id))) + 1;
      const newItem = { ...draft, id: nextId };
      setMaterials((list) => [...list, newItem]);
    } else {
      // edit mode
      setMaterials((list) =>
        list.map((m) => (m.id === draft.id ? { ...draft } : m))
      );
    }
    setOpenDlg(false);
  };

  // cancel dialog
  const handleClose = () => {
    setOpenDlg(false);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Typography variant="h5">Studio Materials Inventory</Typography>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ width: '100%', maxWidth: 500 }}
        >
          <TextField
            size="small"
            fullWidth
            placeholder="Search materials..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <Button variant="contained" onClick={handleCreate}>
            Create New
          </Button>
        </Stack>
      </Stack>

      <Paper variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell width={40}>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Qty</TableCell>
              <TableCell>Brand</TableCell>
              <TableCell>Supplier</TableCell>
              <TableCell>Reorder @</TableCell>
              <TableCell>Last Restocked</TableCell>
              <TableCell align="right" width={90}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.map((m) => (
              <TableRow key={m.id} hover>
                <TableCell>{m.id}</TableCell>
                <TableCell>{m.name}</TableCell>
                <TableCell>{m.category}</TableCell>
                <TableCell>{`${m.quantity} ${m.unit}`}</TableCell>
                <TableCell>{m.brand}</TableCell>
                <TableCell>{m.supplier}</TableCell>
                <TableCell>{m.reorderLevel}</TableCell>
                <TableCell>{m.lastRestocked}</TableCell>
                <TableCell align="right">
                  <Button size="small" onClick={() => handleEdit(m)}>
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
            ))}

            {paginated.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={9}
                  align="center"
                  sx={{ py: 4, color: 'text.secondary' }}
                >
                  No materials found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={filtered.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) =>
            setRowsPerPage(parseInt(e.target.value, 10))
          }
          rowsPerPageOptions={[5, 8, 12, 20]}
        />
      </Paper>

      {/* Dialog for Create / Edit */}
      <Dialog open={openDlg} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>
          {mode === 'create' ? 'Create Material' : `Edit Material #${draft.id}`}
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Name"
              value={draft.name}
              onChange={setField('name')}
              fullWidth
              required
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Category"
                value={draft.category}
                onChange={setField('category')}
                fullWidth
                required
              />
              <TextField
                select
                label="Unit"
                value={draft.unit}
                onChange={setField('unit')}
                fullWidth
              >
                <MenuItem value="pcs">pcs</MenuItem>
                <MenuItem value="tubes">tubes</MenuItem>
                <MenuItem value="rolls">rolls</MenuItem>
                <MenuItem value="bottles">bottles</MenuItem>
                <MenuItem value="sets">sets</MenuItem>
                <MenuItem value="pads">pads</MenuItem>
                <MenuItem value="books">books</MenuItem>
                <MenuItem value="boxes">boxes</MenuItem>
                <MenuItem value="cans">cans</MenuItem>
              </TextField>
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Quantity"
                type="number"
                value={draft.quantity}
                onChange={setField('quantity')}
                fullWidth
                required
                inputProps={{ min: 0 }}
              />
              <TextField
                label="Reorder Level"
                type="number"
                value={draft.reorderLevel}
                onChange={setField('reorderLevel')}
                fullWidth
                inputProps={{ min: 0 }}
              />
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Brand"
                value={draft.brand}
                onChange={setField('brand')}
                fullWidth
              />
              <TextField
                label="Supplier"
                value={draft.supplier}
                onChange={setField('supplier')}
                fullWidth
              />
            </Stack>

            <TextField
              label="Last Restocked"
              type="date"
              value={draft.lastRestocked}
              onChange={setField('lastRestocked')}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            {mode === 'create' ? 'Create' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

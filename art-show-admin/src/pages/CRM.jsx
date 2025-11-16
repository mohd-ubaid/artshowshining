// src/pages/CRM.jsx
import * as React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Tabs,
  Tab,
  Stack,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  Chip,
  Link as MuiLink,
  Pagination,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Tabs as MuiTabs,
  Tab as MuiTab,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import json from '../data/contacts.json';
import groupsJson from '../data/groups.json';
import LinkIcon from '@mui/icons-material/Link';
import EmailIcon from '@mui/icons-material/Email';
import GroupIcon from '@mui/icons-material/Groups';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';

function a11yProps(i) {
  return { id: `crm-tab-${i}`, 'aria-controls': `crm-tabpanel-${i}` };
}
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`crm-tabpanel-${index}`}
      aria-labelledby={`crm-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

export default function CRM() {
  const [tab, setTab] = React.useState(0);

  // ---- Contacts data & UI state ----
  const [contacts, setContacts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  const [query, setQuery] = React.useState('');
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);

  // Companies UI state
  const [companyQuery, setCompanyQuery] = React.useState('');
  const [companyPage, setCompanyPage] = React.useState(1); // 1-based page index
  const [companyPerPage, setCompanyPerPage] = React.useState(12); // cards per page

  // ---- Groups state ----
  const [groups, setGroups] = React.useState([]); // loaded from /data/groups.json
  const [groupsLoading, setGroupsLoading] = React.useState(true);
  const [groupsError, setGroupsError] = React.useState(null);

  // selected group dialog
  const [openGroupDlg, setOpenGroupDlg] = React.useState(false);
  const [selectedGroupId, setSelectedGroupId] = React.useState(null);
  const [groupTab, setGroupTab] = React.useState(0); // 0: in group, 1: not in group

  // load groups.json
  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setGroupsLoading(true);

        if (alive) setGroups(Array.isArray(groupsJson) ? groupsJson : []);
      } catch (e) {
        if (alive) setGroupsError(e.message || 'Failed to load groups');
      } finally {
        if (alive) setGroupsLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const selectedGroup = React.useMemo(
    () => groups.find((g) => g.id === selectedGroupId) || null,
    [groups, selectedGroupId]
  );

  // Build fast lookup sets
  const contactById = React.useMemo(() => {
    const map = new Map();
    for (const c of contacts) map.set(Number(c.id), c);
    return map;
  }, [contacts]);

  const selectedIdSet = React.useMemo(() => {
    const ids = selectedGroup?.contactIds ?? [];
    return new Set(ids.map(Number));
  }, [selectedGroup]);

  const inGroupContacts = React.useMemo(() => {
    if (!selectedGroup) return [];
    return contacts.filter((c) => selectedIdSet.has(Number(c.id)));
  }, [contacts, selectedIdSet, selectedGroup]);

  const notInGroupContacts = React.useMemo(() => {
    if (!selectedGroup) return [];
    return contacts.filter((c) => !selectedIdSet.has(Number(c.id)));
  }, [contacts, selectedIdSet, selectedGroup]);

  // add/remove ops (local state)
  const addContactToGroup = (contactId) => {
    if (!selectedGroup) return;
    const gid = selectedGroup.id;
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== gid) return g;
        const set = new Set((g.contactIds || []).map(Number));
        set.add(Number(contactId));
        return { ...g, contactIds: Array.from(set).sort((a, b) => a - b) };
      })
    );
  };

  const groupsCards = React.useMemo(() => {
    return groups
      .map((g) => ({
        id: g.id,
        name: g.name,
        count: Array.isArray(g.contactIds) ? g.contactIds.length : 0,
        description: g.description || '',
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [groups]);

  const removeContactFromGroup = (contactId) => {
    if (!selectedGroup) return;
    const gid = selectedGroup.id;
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== gid) return g;
        const next = (g.contactIds || [])
          .map(Number)
          .filter((id) => id !== Number(contactId));
        return { ...g, contactIds: next };
      })
    );
  };

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);

        if (alive) setContacts(Array.isArray(json) ? json : []);
      } catch (e) {
        if (alive) setError(e.message || 'Failed to load contacts');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Search (client-side)
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = React.useMemo(() => {
    if (!normalizedQuery) return contacts;
    return contacts.filter((c) => {
      const fields = [
        c.firstName,
        c.lastName,
        c.email,
        c.phone,
        c.company,
        c.jobTitle,
        c.city,
        c.country,
      ];
      return fields.some((f) =>
        String(f || '')
          .toLowerCase()
          .includes(normalizedQuery)
      );
    });
  }, [contacts, normalizedQuery]);

  // Pagination slice
  const paged = React.useMemo(() => {
    const start = page * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  // Reset to page 0 when search or rowsPerPage changes
  React.useEffect(() => {
    setPage(0);
  }, [normalizedQuery, rowsPerPage]);

  // Derive unique companies from contacts
  const companies = React.useMemo(() => {
    const map = new Map();
    for (const c of contacts) {
      const name = (c.company || 'Unknown').trim();
      const existing = map.get(name) || {
        name,
        email: null,
        url: null,
        list: [],
      };

      // choose first seen contact's email as primary
      if (!existing.email && c.email) existing.email = c.email;

      // derive URL from email domain (e.g., user@acme.com -> https://acme.com)
      if (!existing.url && c.email && c.email.includes('@')) {
        const domain = c.email.split('@')[1].toLowerCase();
        if (domain && !domain.endsWith('example.com')) {
          existing.url = `https://${domain}`;
        }
      }

      existing.list.push(c);
      map.set(name, existing);
    }

    // sort by number of contacts desc, then name
    return Array.from(map.values()).sort(
      (a, b) => b.list.length - a.list.length || a.name.localeCompare(b.name)
    );
  }, [contacts]);

  const normCoQuery = companyQuery.trim().toLowerCase();

  const filteredCompanies = React.useMemo(() => {
    if (!normCoQuery) return companies;
    return companies.filter((co) => {
      const fields = [
        co.name,
        co.email,
        co.url,
        co.list?.[0]?.city ?? '',
        co.list?.[0]?.country ?? '',
      ];
      return fields.some((f) =>
        String(f || '')
          .toLowerCase()
          .includes(normCoQuery)
      );
    });
  }, [companies, normCoQuery]);

  // reset to page 1 when query or per-page changes
  React.useEffect(() => {
    setCompanyPage(1);
  }, [normCoQuery, companyPerPage]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCompanies.length / companyPerPage)
  );
  const startIdx = (companyPage - 1) * companyPerPage;
  const pagedCompanies = filteredCompanies.slice(
    startIdx,
    startIdx + companyPerPage
  );

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Contact / CRM
      </Typography>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          allowScrollButtonsMobile
        >
          <Tab label="Contacts" {...a11yProps(0)} />
          <Tab label="Companies" {...a11yProps(1)} />
          <Tab label="Groups" {...a11yProps(2)} />
        </Tabs>

        {/* Contacts */}
        <TabPanel value={tab} index={0}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ mb: 2 }}
          >
            <TextField
              fullWidth
              size="small"
              label="Search contacts"
              placeholder="Search by name, email, phone, company, city…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Stack>

          {loading ? (
            <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
              <CircularProgress size={28} />
            </Box>
          ) : error ? (
            <Box sx={{ color: 'error.main', py: 2 }}>{error}</Box>
          ) : (
            <>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell width={56}>#</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Phone</TableCell>
                      <TableCell>Company</TableCell>
                      <TableCell>Job Title</TableCell>
                      <TableCell>City</TableCell>
                      <TableCell>Country</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paged.map((c, idx) => (
                      <TableRow key={c.id || `${c.email}-${idx}`} hover>
                        <TableCell>{page * rowsPerPage + idx + 1}</TableCell>
                        <TableCell>
                          {(c.firstName || '') + ' ' + (c.lastName || '')}
                        </TableCell>
                        <TableCell>{c.email}</TableCell>
                        <TableCell>{c.phone}</TableCell>
                        <TableCell>{c.company}</TableCell>
                        <TableCell>{c.jobTitle}</TableCell>
                        <TableCell>{c.city}</TableCell>
                        <TableCell>{c.country}</TableCell>
                      </TableRow>
                    ))}

                    {paged.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={8}
                          align="center"
                          sx={{ py: 6, color: 'text.secondary' }}
                        >
                          No contacts found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              <TablePagination
                component="div"
                count={filtered.length}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) =>
                  setRowsPerPage(parseInt(e.target.value, 10))
                }
                rowsPerPageOptions={[5, 10, 25, 50]}
              />
            </>
          )}
        </TabPanel>

        {/* Companies (placeholder) */}
        {/* Companies */}
        <TabPanel value={tab} index={1}>
          {loading ? (
            <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
              <CircularProgress size={28} />
            </Box>
          ) : error ? (
            <Box sx={{ color: 'error.main', py: 2 }}>{error}</Box>
          ) : (
            <>
              {/* Controls: search + per-page */}
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ mb: 2 }}
                alignItems={{ sm: 'center' }}
              >
                <TextField
                  size="small"
                  label="Search companies"
                  placeholder="Search by name, URL, email, city, country…"
                  value={companyQuery}
                  onChange={(e) => setCompanyQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                  fullWidth
                />
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2" color="text.secondary">
                    Per page
                  </Typography>
                  <Select
                    size="small"
                    value={companyPerPage}
                    onChange={(e) => setCompanyPerPage(Number(e.target.value))}
                  >
                    <MenuItem value={8}>8</MenuItem>
                    <MenuItem value={12}>12</MenuItem>
                    <MenuItem value={24}>24</MenuItem>
                    <MenuItem value={48}>48</MenuItem>
                  </Select>
                </Stack>
              </Stack>

              {/* Cards grid */}
              {pagedCompanies.length === 0 ? (
                <Paper
                  variant="outlined"
                  sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}
                >
                  No companies found.
                </Paper>
              ) : (
                <Grid container spacing={2}>
                  {pagedCompanies.map((co) => (
                    <Grid key={co.name} item xs={12} sm={6} md={4} lg={3}>
                      <Card variant="outlined" sx={{ height: '100%' }}>
                        <CardContent>
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            sx={{ mb: 1 }}
                          >
                            <Typography
                              variant="subtitle1"
                              sx={{ fontWeight: 600 }}
                            >
                              {co.name}
                            </Typography>
                            <Chip
                              size="small"
                              label={`${co.list.length} contact${
                                co.list.length > 1 ? 's' : ''
                              }`}
                            />
                          </Stack>

                          <Stack spacing={1}>
                            <Stack
                              direction="row"
                              spacing={1}
                              alignItems="center"
                            >
                              <LinkIcon fontSize="small" />
                              {co.url ? (
                                <MuiLink
                                  href={co.url}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {co.url}
                                </MuiLink>
                              ) : (
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  —
                                </Typography>
                              )}
                            </Stack>

                            <Stack
                              direction="row"
                              spacing={1}
                              alignItems="center"
                            >
                              <EmailIcon fontSize="small" />
                              {co.email ? (
                                <MuiLink href={`mailto:${co.email}`}>
                                  {co.email}
                                </MuiLink>
                              ) : (
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  —
                                </Typography>
                              )}
                            </Stack>
                          </Stack>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}

              {/* Pagination */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Pagination
                  count={totalPages}
                  page={companyPage}
                  onChange={(_, p) => setCompanyPage(p)}
                  shape="rounded"
                  color="primary"
                  showFirstButton
                  showLastButton
                />
              </Box>
            </>
          )}
        </TabPanel>

        {/* Groups */}
        <TabPanel value={tab} index={2}>
          {groupsLoading ? (
            <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
              <CircularProgress size={28} />
            </Box>
          ) : groupsError ? (
            <Box sx={{ color: 'error.main', py: 2 }}>{groupsError}</Box>
          ) : (
            <>
              {groupsCards.length === 0 ? (
                <Paper
                  variant="outlined"
                  sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}
                >
                  No groups found.
                </Paper>
              ) : (
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  {groupsCards.map((gr) => (
                    <Grid key={gr.id} item xs={12} sm={6} md={4} lg={3}>
                      <Card
                        variant="outlined"
                        sx={{ height: '100%', cursor: 'pointer' }}
                        onClick={() => {
                          setSelectedGroupId(gr.id);
                          setGroupTab(0);
                          setOpenGroupDlg(true);
                        }}
                      >
                        <CardContent>
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            sx={{ mb: 1 }}
                          >
                            <Stack
                              direction="row"
                              spacing={1}
                              alignItems="center"
                            >
                              <GroupIcon fontSize="small" />
                              <Typography
                                variant="subtitle1"
                                sx={{ fontWeight: 600 }}
                              >
                                {gr.name}
                              </Typography>
                            </Stack>
                            <Chip
                              size="small"
                              label={`${gr.count} contact${
                                gr.count !== 1 ? 's' : ''
                              }`}
                            />
                          </Stack>
                          {gr.description && (
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              noWrap
                              title={gr.description}
                            >
                              {gr.description}
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </>
          )}

          {/* Group dialog */}
          <Dialog
            open={openGroupDlg}
            onClose={() => setOpenGroupDlg(false)}
            fullWidth
            maxWidth="lg"
          >
            <DialogTitle>
              {selectedGroup ? `Group: ${selectedGroup.name}` : 'Group'}
            </DialogTitle>
            <DialogContent dividers sx={{ p: 0 }}>
              <Box sx={{ px: 2, pt: 1 }}>
                <MuiTabs
                  value={groupTab}
                  onChange={(_, v) => setGroupTab(v)}
                  variant="scrollable"
                  allowScrollButtonsMobile
                >
                  <MuiTab
                    label={`Contacts in Group (${inGroupContacts.length})`}
                  />
                  <MuiTab
                    label={`Contacts Not in Group (${notInGroupContacts.length})`}
                  />
                </MuiTabs>
              </Box>

              {/* Panels */}
              <Box sx={{ p: 2 }}>
                {groupTab === 0 && (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell width={56}>#</TableCell>
                          <TableCell>Name</TableCell>
                          <TableCell>Email</TableCell>
                          <TableCell>Company</TableCell>
                          <TableCell>City</TableCell>
                          <TableCell align="right">Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {inGroupContacts.map((c, idx) => (
                          <TableRow key={c.id} hover>
                            <TableCell>{idx + 1}</TableCell>
                            <TableCell>{`${c.firstName || ''} ${
                              c.lastName || ''
                            }`}</TableCell>
                            <TableCell>{c.email}</TableCell>
                            <TableCell>{c.company}</TableCell>
                            <TableCell>{c.city}</TableCell>
                            <TableCell align="right">
                              <Button
                                size="small"
                                color="error"
                                startIcon={<PersonRemoveIcon />}
                                onClick={() => removeContactFromGroup(c.id)}
                              >
                                Remove
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        {inGroupContacts.length === 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              align="center"
                              sx={{ py: 6, color: 'text.secondary' }}
                            >
                              No contacts in this group.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}

                {groupTab === 1 && (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell width={56}>#</TableCell>
                          <TableCell>Name</TableCell>
                          <TableCell>Email</TableCell>
                          <TableCell>Company</TableCell>
                          <TableCell>City</TableCell>
                          <TableCell align="right">Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {notInGroupContacts.map((c, idx) => (
                          <TableRow key={c.id} hover>
                            <TableCell>{idx + 1}</TableCell>
                            <TableCell>{`${c.firstName || ''} ${
                              c.lastName || ''
                            }`}</TableCell>
                            <TableCell>{c.email}</TableCell>
                            <TableCell>{c.company}</TableCell>
                            <TableCell>{c.city}</TableCell>
                            <TableCell align="right">
                              <Button
                                size="small"
                                startIcon={<PersonAddAlt1Icon />}
                                onClick={() => addContactToGroup(c.id)}
                              >
                                Add
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        {notInGroupContacts.length === 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              align="center"
                              sx={{ py: 6, color: 'text.secondary' }}
                            >
                              Everyone is already in this group.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Box>
            </DialogContent>
            <DialogActions>
              {/* Optional export updated groups.json */}
              {/* <Button onClick={() => downloadGroups(groups)} variant="outlined">Download JSON</Button> */}
              <Button
                onClick={() => setOpenGroupDlg(false)}
                variant="contained"
              >
                Done
              </Button>
            </DialogActions>
          </Dialog>
        </TabPanel>
      </Paper>
    </Container>
  );
}

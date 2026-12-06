import {useState} from 'react';
import {Alert, Box, Button, CircularProgress, Container, IconButton, InputAdornment, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ClearIcon from '@mui/icons-material/Clear';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {Link as RouterLink, useNavigate} from 'react-router-dom';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {employeeApi} from '../api/client';
import {useToast} from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import EmployeeAvatar from '../components/EmployeeAvatar';
import {errorMessage} from '../utils/errors';
import {fullName} from '../utils/format';
import useDebounce from '../utils/useDebounce';

export default function EmployeeListPage() {
  const [filters, setFilters] = useState({department: '', position: ''});
  const [toDelete, setToDelete] = useState(null);
  const debounced = useDebounce(filters, 400);
  const params = Object.fromEntries(Object.entries(debounced).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
  const searching = Object.keys(params).length > 0;
  const navigate = useNavigate();
  const notify = useToast();
  const queryClient = useQueryClient();

  // Search is done by the backend API, not by filtering in the browser.
  const {data: employees = [], isLoading, isError, error, isFetching, refetch} = useQuery({
    queryKey: ['employees', params],
    queryFn: () => (searching ? employeeApi.search(params) : employeeApi.list())
  });

  const remove = useMutation({
    mutationFn: id => employeeApi.remove(id),
    onSuccess: () => {
      notify(`${fullName(toDelete)} was deleted.`);
      setToDelete(null);
      queryClient.invalidateQueries({queryKey: ['employees']});
    },
    onError: err => { notify(errorMessage(err), 'error'); setToDelete(null); }
  });

  const change = e => setFilters(f => ({...f, [e.target.name]: e.target.value}));
  const clear = () => setFilters({department: '', position: ''});
  const hasInput = filters.department || filters.position;

  return (
    <Container maxWidth="lg" sx={{py: 4}}>
      <Stack direction={{xs: 'column', sm: 'row'}} justifyContent="space-between" alignItems={{xs: 'stretch', sm: 'center'}} spacing={2} sx={{mb: 3}}>
        <Box>
          <Typography variant="h4" component="h1" fontWeight={700}>Employees List</Typography>
          <Typography color="text.secondary">Manage the employees you have added</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to="/employees/add">Add Employee</Button>
      </Stack>

      <Paper variant="outlined" sx={{p: 2, mb: 3}}>
        <Stack component="form" role="search" onSubmit={e => e.preventDefault()} direction={{xs: 'column', md: 'row'}} spacing={2} alignItems="center">
          <TextField fullWidth size="small" name="department" label="Search by Department" value={filters.department} onChange={change}
            slotProps={{input: {startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>}}} />
          <TextField fullWidth size="small" name="position" label="Search by Position" value={filters.position} onChange={change}
            slotProps={{input: {startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>}}} />
          <Button variant="outlined" startIcon={<ClearIcon />} onClick={clear} disabled={!hasInput} sx={{whiteSpace: 'nowrap', minWidth: 150}}>Clear Search</Button>
        </Stack>
        {searching && !isLoading && (
          <Typography variant="body2" color="text.secondary" sx={{mt: 1.5}}>
            {employees.length} result{employees.length === 1 ? '' : 's'} for {Object.entries(params).map(([k, v]) => `${k} “${v}”`).join(' and ')}
            {isFetching && ' …'}
          </Typography>
        )}
      </Paper>

      {isLoading ? (
        <Box sx={{display: 'flex', justifyContent: 'center', py: 8}}><CircularProgress aria-label="Loading employees" /></Box>
      ) : isError ? (
        <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>{errorMessage(error)}</Alert>
      ) : employees.length === 0 ? (
        <Paper variant="outlined" sx={{p: 6, textAlign: 'center'}}>
          <Typography variant="h6">{searching ? 'No employees match your search' : 'No employees yet'}</Typography>
          <Typography color="text.secondary" sx={{mb: 2}}>{searching ? 'Try a different department or position.' : 'Add your first employee to get started.'}</Typography>
          {searching ? <Button onClick={clear}>Clear Search</Button> : <Button variant="contained" component={RouterLink} to="/employees/add">Add Employee</Button>}
        </Paper>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table aria-label="Employees">
            <TableHead sx={{bgcolor: 'grey.100'}}>
              <TableRow>
                <TableCell>Photo</TableCell>
                <TableCell>Name</TableCell>
                <TableCell sx={{display: {xs: 'none', md: 'table-cell'}}}>Email</TableCell>
                <TableCell>Position</TableCell>
                <TableCell sx={{display: {xs: 'none', sm: 'table-cell'}}}>Department</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employees.map(e => (
                <TableRow key={e._id} hover>
                  <TableCell><EmployeeAvatar employee={e} /></TableCell>
                  <TableCell sx={{fontWeight: 600}}>{fullName(e)}</TableCell>
                  <TableCell sx={{display: {xs: 'none', md: 'table-cell'}}}>{e.email}</TableCell>
                  <TableCell>{e.position}</TableCell>
                  <TableCell sx={{display: {xs: 'none', sm: 'table-cell'}}}>{e.department}</TableCell>
                  <TableCell align="right" sx={{whiteSpace: 'nowrap'}}>
                    <Tooltip title="View"><IconButton color="info" aria-label={`View ${fullName(e)}`} onClick={() => navigate(`/employees/${e._id}`)}><VisibilityIcon /></IconButton></Tooltip>
                    <Tooltip title="Update"><IconButton color="primary" aria-label={`Update ${fullName(e)}`} onClick={() => navigate(`/employees/${e._id}/edit`)}><EditIcon /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton color="error" aria-label={`Delete ${fullName(e)}`} onClick={() => setToDelete(e)}><DeleteIcon /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)} pending={remove.isPending}
        title="Delete employee?"
        message={toDelete ? `This will permanently delete ${fullName(toDelete)} (${toDelete.position}). This cannot be undone.` : ''}
        onClose={() => setToDelete(null)} onConfirm={() => remove.mutate(toDelete._id)}
      />
    </Container>
  );
}

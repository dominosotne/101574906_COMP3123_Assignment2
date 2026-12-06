import {useState} from 'react';
import {Alert, Avatar, Box, Button, CircularProgress, Container, Divider, Grid, Paper, Stack, Typography} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {Link as RouterLink, useNavigate, useParams} from 'react-router-dom';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {employeeApi, pictureUrl} from '../api/client';
import {useToast} from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import {errorMessage} from '../utils/errors';
import {formatDate, formatSalary, fullName} from '../utils/format';

function Detail({label, value}) {
  return (
    <Grid size={{xs: 12, sm: 6}}>
      <Typography variant="overline" color="text.secondary">{label}</Typography>
      <Typography variant="body1" fontWeight={500}>{value}</Typography>
    </Grid>
  );
}

export default function EmployeeDetailsPage() {
  const {id} = useParams();
  const [confirm, setConfirm] = useState(false);
  const navigate = useNavigate();
  const notify = useToast();
  const queryClient = useQueryClient();
  const {data: e, isLoading, isError, error} = useQuery({queryKey: ['employee', id], queryFn: () => employeeApi.get(id), retry: false});
  const remove = useMutation({
    mutationFn: () => employeeApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['employees']});
      notify(`${fullName(e)} was deleted.`);
      navigate('/employees', {replace: true});
    },
    onError: err => { setConfirm(false); notify(errorMessage(err), 'error'); }
  });

  return (
    <Container maxWidth="md" sx={{py: 4}}>
      <Button startIcon={<ArrowBackIcon />} component={RouterLink} to="/employees" sx={{mb: 2}}>Back to Employees</Button>
      {isLoading ? (
        <Box sx={{display: 'flex', justifyContent: 'center', py: 8}}><CircularProgress /></Box>
      ) : isError ? (
        <Alert severity="error">{errorMessage(error)}</Alert>
      ) : (
        <Paper variant="outlined" sx={{p: {xs: 2, sm: 4}}}>
          <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>View Employee Details</Typography>
          <Stack direction={{xs: 'column', sm: 'row'}} spacing={3} alignItems="center" sx={{mb: 3}}>
            <Avatar src={pictureUrl(e.profile_picture) || undefined} alt={fullName(e)} sx={{width: 140, height: 140, fontSize: 48, bgcolor: 'primary.light'}}>
              {e.first_name[0]}{e.last_name[0]}
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={700}>{fullName(e)}</Typography>
              <Typography color="text.secondary">{e.position} · {e.department}</Typography>
            </Box>
          </Stack>
          <Divider sx={{mb: 2}} />
          <Grid container spacing={2}>
            <Detail label="First Name" value={e.first_name} />
            <Detail label="Last Name" value={e.last_name} />
            <Detail label="Email" value={e.email} />
            <Detail label="Position" value={e.position} />
            <Detail label="Department" value={e.department} />
            <Detail label="Salary" value={formatSalary(e.salary)} />
            <Detail label="Date of Joining" value={formatDate(e.date_of_joining)} />
            <Detail label="Last Updated" value={formatDate(e.updated_at)} />
          </Grid>
          <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{mt: 3}}>
            <Button color="error" variant="outlined" startIcon={<DeleteIcon />} onClick={() => setConfirm(true)}>Delete</Button>
            <Button variant="contained" startIcon={<EditIcon />} component={RouterLink} to={`/employees/${e._id}/edit`}>Update</Button>
          </Stack>
        </Paper>
      )}
      <ConfirmDialog open={confirm} pending={remove.isPending} title="Delete employee?"
        message={e ? `This will permanently delete ${fullName(e)}. This cannot be undone.` : ''}
        onClose={() => setConfirm(false)} onConfirm={() => remove.mutate()} />
    </Container>
  );
}

import {Alert, Box, Button, CircularProgress, Container, Paper, Typography} from '@mui/material';
import {Link as RouterLink, useNavigate, useParams} from 'react-router-dom';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {employeeApi} from '../api/client';
import {useToast} from '../context/ToastContext';
import EmployeeForm from '../components/EmployeeForm';
import {errorMessage} from '../utils/errors';
import {fullName} from '../utils/format';

export default function EmployeeFormPage({mode}) {
  const {id} = useParams();
  const editing = mode === 'edit';
  const navigate = useNavigate();
  const notify = useToast();
  const queryClient = useQueryClient();
  const current = useQuery({queryKey: ['employee', id], queryFn: () => employeeApi.get(id), enabled: editing, retry: false});
  const save = useMutation({
    mutationFn: data => (editing ? employeeApi.update(id, data) : employeeApi.create(data)),
    onSuccess: employee => {
      queryClient.invalidateQueries({queryKey: ['employees']});
      queryClient.setQueryData(['employee', employee._id], employee);
      notify(editing ? `${fullName(employee)} was updated.` : `${fullName(employee)} was added.`);
      navigate(editing ? `/employees/${employee._id}` : '/employees');
    }
  });

  return (
    <Container maxWidth="md" sx={{py: 4}}>
      <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>{editing ? 'Update Employee' : 'Add Employee'}</Typography>
      <Paper variant="outlined" sx={{p: {xs: 2, sm: 4}}}>
        {editing && current.isLoading ? (
          <Box sx={{display: 'flex', justifyContent: 'center', py: 6}}><CircularProgress /></Box>
        ) : editing && current.isError ? (
          <Alert severity="error" action={<Button color="inherit" component={RouterLink} to="/employees">Back to list</Button>}>{errorMessage(current.error)}</Alert>
        ) : (
          <EmployeeForm
            initial={editing ? current.data : null}
            submitLabel={editing ? 'Save Changes' : 'Add Employee'}
            pending={save.isPending}
            serverError={save.error}
            onSubmit={data => save.mutate(data)}
            onCancel={() => navigate(-1)}
          />
        )}
      </Paper>
    </Container>
  );
}

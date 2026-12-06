import {useState} from 'react';
import {Alert, Button, Link, Stack, TextField, Typography} from '@mui/material';
import {Link as RouterLink, useLocation, useNavigate} from 'react-router-dom';
import {useMutation} from '@tanstack/react-query';
import {authApi} from '../api/client';
import {useAuth} from '../context/AuthContext';
import {useToast} from '../context/ToastContext';
import {errorMessage} from '../utils/errors';
import AuthLayout from './AuthLayout';

export default function LoginPage() {
  const [values, setValues] = useState({identifier: '', password: ''});
  const [errors, setErrors] = useState({});
  const {login} = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const mutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: data => {
      login(data.token, data.user);
      notify(`Welcome back, ${data.user.username}!`);
      navigate(location.state?.from || '/employees', {replace: true});
    }
  });

  const change = e => { setValues(v => ({...v, [e.target.name]: e.target.value})); setErrors(er => ({...er, [e.target.name]: undefined})); };
  const submit = e => {
    e.preventDefault();
    const found = {};
    if (!values.identifier.trim()) found.identifier = 'Username or email is required';
    else if (values.identifier.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.identifier.trim())) found.identifier = 'Enter a valid email address';
    if (!values.password) found.password = 'Password is required';
    setErrors(found);
    if (!Object.keys(found).length) mutation.mutate(values);
  };

  return (
    <AuthLayout title="Login" subtitle="Sign in to manage your employees">
      <Stack component="form" noValidate onSubmit={submit} spacing={2}>
        {mutation.isError && <Alert severity="error">{errorMessage(mutation.error)}</Alert>}
        <TextField id="identifier" name="identifier" label="Username or Email" autoComplete="username" autoFocus required value={values.identifier} onChange={change} error={Boolean(errors.identifier)} helperText={errors.identifier} />
        <TextField id="password" name="password" label="Password" type="password" autoComplete="current-password" required value={values.password} onChange={change} error={Boolean(errors.password)} helperText={errors.password} />
        <Button type="submit" variant="contained" size="large" disabled={mutation.isPending}>{mutation.isPending ? 'Signing in…' : 'Login'}</Button>
        <Typography variant="body2" textAlign="center">No account? <Link component={RouterLink} to="/signup">Sign up</Link></Typography>
      </Stack>
    </AuthLayout>
  );
}

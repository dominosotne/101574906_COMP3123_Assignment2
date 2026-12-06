import {useState} from 'react';
import {Alert, Button, Link, Stack, TextField, Typography} from '@mui/material';
import {Link as RouterLink, useNavigate} from 'react-router-dom';
import {useMutation} from '@tanstack/react-query';
import {authApi} from '../api/client';
import {useToast} from '../context/ToastContext';
import {errorMessage, fieldErrors} from '../utils/errors';
import AuthLayout from './AuthLayout';

// Mirrors the backend rules: 10-72 chars, upper, lower, digit and symbol.
function passwordProblem(p) {
  if (p.length < 10) return 'At least 10 characters';
  if (p.length > 72) return 'At most 72 characters';
  if (!/[a-z]/.test(p)) return 'Add a lowercase letter';
  if (!/[A-Z]/.test(p)) return 'Add an uppercase letter';
  if (!/[0-9]/.test(p)) return 'Add a number';
  if (!/[^a-zA-Z0-9]/.test(p)) return 'Add a symbol';
  return '';
}

export default function SignupPage() {
  const [values, setValues] = useState({username: '', email: '', password: '', confirm: ''});
  const [errors, setErrors] = useState({});
  const notify = useToast();
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: ({confirm, ...body}) => authApi.signup(body),
    onSuccess: () => { notify('Account created. Please log in.'); navigate('/login', {replace: true}); },
    onError: error => setErrors(fieldErrors(error))
  });

  const change = e => { setValues(v => ({...v, [e.target.name]: e.target.value})); setErrors(er => ({...er, [e.target.name]: undefined})); };
  const submit = e => {
    e.preventDefault();
    const found = {};
    if (!values.username.trim()) found.username = 'Username is required';
    else if (!/^[a-zA-Z0-9_]{3,40}$/.test(values.username.trim())) found.username = '3-40 letters, numbers or underscores';
    if (!values.email.trim()) found.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) found.email = 'Enter a valid email address';
    const pw = passwordProblem(values.password);
    if (!values.password) found.password = 'Password is required'; else if (pw) found.password = pw;
    if (values.confirm !== values.password) found.confirm = 'Passwords do not match';
    setErrors(found);
    if (!Object.keys(found).length) mutation.mutate({...values, username: values.username.trim(), email: values.email.trim()});
  };

  return (
    <AuthLayout title="Sign Up" subtitle="Create an account to get started">
      <Stack component="form" noValidate onSubmit={submit} spacing={2}>
        {mutation.isError && <Alert severity="error">{errorMessage(mutation.error)}</Alert>}
        <TextField id="username" name="username" label="Username" autoComplete="username" autoFocus required value={values.username} onChange={change} error={Boolean(errors.username)} helperText={errors.username} />
        <TextField id="email" name="email" label="Email" type="email" autoComplete="email" required value={values.email} onChange={change} error={Boolean(errors.email)} helperText={errors.email} />
        <TextField id="password" name="password" label="Password" type="password" autoComplete="new-password" required value={values.password} onChange={change} error={Boolean(errors.password)} helperText={errors.password || '10+ chars with upper, lower, number and symbol'} />
        <TextField id="confirm" name="confirm" label="Confirm Password" type="password" autoComplete="new-password" required value={values.confirm} onChange={change} error={Boolean(errors.confirm)} helperText={errors.confirm} />
        <Button type="submit" variant="contained" size="large" disabled={mutation.isPending}>{mutation.isPending ? 'Creating account…' : 'Sign Up'}</Button>
        <Typography variant="body2" textAlign="center">Already registered? <Link component={RouterLink} to="/login">Login</Link></Typography>
      </Stack>
    </AuthLayout>
  );
}

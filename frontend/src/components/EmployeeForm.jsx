import {useEffect, useState} from 'react';
import {Alert, Avatar, Box, Button, Grid, InputAdornment, Stack, TextField, Typography} from '@mui/material';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import {pictureUrl} from '../api/client';
import {errorMessage, fieldErrors} from '../utils/errors';
import {toInputDate} from '../utils/format';

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const EMPTY = {first_name: '', last_name: '', email: '', position: '', department: '', salary: '', date_of_joining: ''};
const FIELDS = [
  ['first_name', 'First Name', 6], ['last_name', 'Last Name', 6],
  ['email', 'Email', 12, 'email'],
  ['position', 'Position', 6], ['department', 'Department', 6],
  ['salary', 'Salary', 6, 'number'], ['date_of_joining', 'Date of Joining', 6, 'date']
];

function validate(values) {
  const errors = {};
  for (const [name, label] of FIELDS) if (!String(values[name]).trim()) errors[name] = `${label} is required`;
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Enter a valid email address';
  if (values.salary !== '' && !(Number(values.salary) > 0)) errors.salary = 'Salary must be a positive number';
  return errors;
}

export default function EmployeeForm({initial, submitLabel, pending, serverError, onSubmit, onCancel}) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (initial) setValues({...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map(k => [k, initial[k] ?? '']) ), date_of_joining: toInputDate(initial.date_of_joining)});
  }, [initial]);

  useEffect(() => {
    if (!file) { setPreview(null); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => { if (serverError) setErrors(prev => ({...prev, ...fieldErrors(serverError)})); }, [serverError]);

  const change = e => {
    const {name, value} = e.target;
    setValues(v => ({...v, [name]: value}));
    setErrors(err => ({...err, [name]: undefined}));
  };

  const pickFile = e => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    if (!TYPES.includes(picked.type)) { setFileError('Only JPEG, PNG or WebP images are allowed.'); return; }
    if (picked.size > MAX_BYTES) { setFileError('Image must be 2 MB or smaller.'); return; }
    setFileError('');
    setFile(picked);
  };

  const submit = e => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    const data = new FormData();
    for (const key of Object.keys(EMPTY)) data.append(key, String(values[key]).trim());
    if (file) data.append('profile_picture', file);
    onSubmit(data);
  };

  const shown = preview || pictureUrl(initial?.profile_picture);
  return (
    <Box component="form" noValidate onSubmit={submit}>
      {serverError && <Alert severity="error" sx={{mb: 2}}>{errorMessage(serverError)}</Alert>}
      <Stack direction={{xs: 'column', sm: 'row'}} spacing={2} alignItems="center" sx={{mb: 3}}>
        <Avatar src={shown || undefined} sx={{width: 96, height: 96}} alt="Profile picture preview" />
        <Box>
          <Button variant="outlined" component="label" startIcon={<PhotoCameraIcon />}>
            {shown ? 'Replace Picture' : 'Upload Picture'}
            <input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} aria-label="Profile picture" />
          </Button>
          {file && <Button sx={{ml: 1}} onClick={() => setFile(null)}>Remove</Button>}
          <Typography variant="body2" color={fileError ? 'error' : 'text.secondary'} sx={{mt: 0.5}}>
            {fileError || (file ? `${file.name} (${Math.round(file.size / 1024)} KB)` : 'JPEG, PNG or WebP, up to 2 MB')}
          </Typography>
        </Box>
      </Stack>
      <Grid container spacing={2}>
        {FIELDS.map(([name, label, width, type]) => (
          <Grid key={name} size={{xs: 12, sm: width}}>
            <TextField
              fullWidth required id={name} name={name} label={label} type={type || 'text'}
              value={values[name]} onChange={change}
              error={Boolean(errors[name])} helperText={errors[name] || ' '}
              slotProps={{
                inputLabel: type === 'date' ? {shrink: true} : undefined,
                input: name === 'salary' ? {startAdornment: <InputAdornment position="start">$</InputAdornment>} : undefined,
                htmlInput: name === 'salary' ? {min: 0, step: '0.01'} : undefined
              }}
            />
          </Grid>
        ))}
      </Grid>
      <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{mt: 1}}>
        <Button onClick={onCancel} disabled={pending}>Cancel</Button>
        <Button type="submit" variant="contained" disabled={pending}>{pending ? 'Saving…' : submitLabel}</Button>
      </Stack>
    </Box>
  );
}

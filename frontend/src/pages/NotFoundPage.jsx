import {Button, Container, Typography} from '@mui/material';
import {Link as RouterLink} from 'react-router-dom';
export default function NotFoundPage() {
  return (
    <Container maxWidth="sm" sx={{py: 10, textAlign: 'center'}}>
      <Typography variant="h2" fontWeight={700} color="primary">404</Typography>
      <Typography variant="h5" gutterBottom>Page not found</Typography>
      <Typography color="text.secondary" sx={{mb: 3}}>The page you are looking for does not exist.</Typography>
      <Button variant="contained" component={RouterLink} to="/">Go home</Button>
    </Container>
  );
}

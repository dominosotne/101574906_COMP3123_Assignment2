import {Box, Container, Paper, Typography} from '@mui/material';
export default function AuthLayout({title, subtitle, children}) {
  return (
    <Container maxWidth="xs" sx={{py: {xs: 4, md: 8}}}>
      <Paper elevation={3} sx={{p: {xs: 3, sm: 4}}}>
        <Box sx={{mb: 3, textAlign: 'center'}}>
          <Typography variant="h5" component="h1" fontWeight={700}>{title}</Typography>
          <Typography color="text.secondary">{subtitle}</Typography>
        </Box>
        {children}
      </Paper>
    </Container>
  );
}

import {AppBar, Box, Button, Chip, Container, Toolbar, Typography} from '@mui/material';
import BadgeIcon from '@mui/icons-material/Badge';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import {Link as RouterLink} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';

export default function NavBar() {
  const {isAuthenticated, user, logout} = useAuth();
  return (
    <AppBar position="sticky" elevation={1}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{gap: 1, flexWrap: 'wrap'}}>
          <BadgeIcon />
          <Typography variant="h6" component={RouterLink} to={isAuthenticated ? '/employees' : '/login'} sx={{color: 'inherit', textDecoration: 'none', fontWeight: 700, flexGrow: 1}}>
            Employee Management
          </Typography>
          {isAuthenticated ? (
            <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
              <Button color="inherit" component={RouterLink} to="/employees">Employees</Button>
              <Button color="inherit" component={RouterLink} to="/employees/add">Add Employee</Button>
              <Chip icon={<PersonIcon />} label={user?.username} sx={{bgcolor: 'rgba(255,255,255,0.15)', color: 'inherit', display: {xs: 'none', sm: 'flex'}}} />
              <Button color="inherit" variant="outlined" startIcon={<LogoutIcon />} onClick={() => logout('You have been logged out.')}>Logout</Button>
            </Box>
          ) : (
            <Box sx={{display: 'flex', gap: 1}}>
              <Button color="inherit" component={RouterLink} to="/login">Login</Button>
              <Button color="inherit" variant="outlined" component={RouterLink} to="/signup">Sign Up</Button>
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}

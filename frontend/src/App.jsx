import {Box} from '@mui/material';
import {Navigate, Route, Routes} from 'react-router-dom';
import NavBar from './components/NavBar';
import {ProtectedRoute, PublicOnlyRoute} from './components/RouteGuards';
import EmployeeDetailsPage from './pages/EmployeeDetailsPage';
import EmployeeFormPage from './pages/EmployeeFormPage';
import EmployeeListPage from './pages/EmployeeListPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import SignupPage from './pages/SignupPage';

export default function App() {
  return (
    <Box sx={{minHeight: '100vh', bgcolor: 'grey.50'}}>
      <NavBar />
      <Routes>
        <Route path="/" element={<Navigate to="/employees" replace />} />
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/employees" element={<EmployeeListPage />} />
          <Route path="/employees/add" element={<EmployeeFormPage mode="add" />} />
          <Route path="/employees/:id" element={<EmployeeDetailsPage />} />
          <Route path="/employees/:id/edit" element={<EmployeeFormPage mode="edit" key="edit" />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Box>
  );
}

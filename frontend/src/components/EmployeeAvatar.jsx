import {Avatar} from '@mui/material';
import {pictureUrl} from '../api/client';

// Shows the stored picture, or the employee's initials as a placeholder.
export default function EmployeeAvatar({employee, size = 40}) {
  const initials = `${employee?.first_name?.[0] || ''}${employee?.last_name?.[0] || ''}`.toUpperCase();
  return (
    <Avatar src={pictureUrl(employee?.profile_picture) || undefined} alt={employee ? `${employee.first_name} ${employee.last_name}` : 'Employee'} sx={{width: size, height: size, bgcolor: 'primary.light', fontSize: size / 2.6}}>
      {initials}
    </Avatar>
  );
}

// Turns an Axios error into a short, user-friendly message. Never shows stack traces or raw objects.
export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (!error.response) {
    if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
    return 'Cannot reach the server. Check your connection or try again later.';
  }
  const {status, data} = error.response;
  const code = data?.error?.code;
  const message = data?.error?.message;
  switch (status) {
    case 400:
      if (code === 'FILE_TOO_LARGE' || code === 'INVALID_FILE_TYPE') return message;
      if (data?.error?.details?.length) return 'Please fix the highlighted fields: ' + data.error.details.map(d => `${d.field || 'request'} – ${d.message}`).join('; ');
      return message || 'Some of the information is invalid.';
    case 401:
      if (code === 'INVALID_CREDENTIALS') return 'Invalid username/email or password.';
      return 'Your session has expired. Please log in again.';
    case 403: return 'You do not have permission to access this employee.';
    case 404: return 'Employee not found.';
    case 409: return 'That username or email is already registered.';
    case 413: return 'The request is too large.';
    case 429: return 'Too many attempts. Please wait a few minutes and try again.';
    default: return status >= 500 ? 'The server had a problem. Please try again later.' : (message || fallback);
  }
}

export function fieldErrors(error) {
  const details = error?.response?.data?.error?.details;
  if (!Array.isArray(details)) return {};
  return Object.fromEntries(details.filter(d => d.field).map(d => [d.field, d.message]));
}

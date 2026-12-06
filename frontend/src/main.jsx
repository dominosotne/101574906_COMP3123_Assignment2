import React from 'react';
import ReactDOM from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {CssBaseline, ThemeProvider, createTheme} from '@mui/material';
import App from './App';
import {AuthProvider} from './context/AuthContext';
import {ToastProvider} from './context/ToastContext';

const theme = createTheme({palette: {primary: {main: '#1565c0'}}, shape: {borderRadius: 8}});
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Do not retry client errors such as 401/403/404.
      retry: (count, error) => !error?.response && count < 2
    }
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ToastProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </ToastProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  </React.StrictMode>
);

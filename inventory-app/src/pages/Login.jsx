import React, { useState } from 'react';
import { Box, Paper, TextField, Button, Typography, Stack, alpha, Snackbar, Alert } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LockOutlined as LockIcon } from '@mui/icons-material';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [successOpen, setSuccessOpen] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      setSuccessOpen(true);
      // Wait for 1.5 seconds so the user sees the success message
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      setError("Invalid Credentials. Please try again.");
    }
  };

  return (
    <Box sx={{ 
      height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #F4F7FC 0%, #E0E4E8 100%)'
    }}>
      <Paper elevation={0} sx={{ 
        p: 5, width: 400, borderRadius: '32px', textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,0.05)', border: '1px solid rgba(26, 35, 126, 0.1)'
      }}>
        <Box sx={{ 
          width: 60, height: 60, bgcolor: alpha('#1A237E', 0.1), 
          color: '#1A237E', borderRadius: '16px', display: 'flex', 
          alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 3 
        }}>
          <LockIcon />
        </Box>
        <Typography variant="h4" fontWeight="900" color="#1A237E" gutterBottom>
          Admin Login
        </Typography>
        
        <form onSubmit={handleLogin}>
          <Stack spacing={3}>
            {error && <Alert severity="error" sx={{ borderRadius: '12px' }}>{error}</Alert>}
            <TextField 
              fullWidth label="Admin Email" 
              onChange={(e) => setEmail(e.target.value)} 
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
            <TextField 
              fullWidth type="password" label="Security Password" 
              onChange={(e) => setPassword(e.target.value)} 
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
            <Button 
              fullWidth type="submit" variant="contained" 
              sx={{ bgcolor: '#1A237E', py: 1.5, borderRadius: '12px', fontWeight: 700 }}
            >
              Enter Dashboard
            </Button>
          </Stack>
        </form>
      </Paper>

      {/* SUCCESS MESSAGE */}
      <Snackbar open={successOpen} autoHideDuration={2000} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="success" variant="filled" sx={{ width: '100%', borderRadius: '12px' }}>
          Login Successful! Redirecting to Dashboard...
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Login;
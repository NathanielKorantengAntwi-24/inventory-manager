import React, { useState } from 'react';
import { Box, Paper, TextField, Button, Typography, Stack, alpha, Snackbar, Alert, IconButton, Tooltip } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  PersonAddOutlined as RegisterIcon, 
  ArrowBackIosNew as BackIcon // New Icon for navigation
} from '@mui/icons-material';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [successOpen, setSuccessOpen] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await register(email, password);
      setSuccessOpen(true);
      
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      alert("Error creating account: " + err.message);
    }
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#F4F7FC' }}>
      <Paper 
        elevation={0} 
        sx={{ 
          p: 5, 
          width: 400, 
          borderRadius: '32px', 
          textAlign: 'center', 
          boxShadow: '0 20px 60px rgba(0,0,0,0.05)',
          position: 'relative' // Needed to position the back arrow
        }}
      >
        {/* --- BACK BUTTON ICON --- */}
        <Tooltip title="Back to Dashboard">
          <IconButton 
            onClick={() => navigate('/')}
            sx={{ 
              position: 'absolute', 
              top: 24, 
              left: 24, 
              bgcolor: alpha('#1A237E', 0.05),
              '&:hover': { bgcolor: alpha('#1A237E', 0.1) }
            }}
          >
            <BackIcon sx={{ fontSize: 18, color: '#1A237E' }} />
          </IconButton>
        </Tooltip>

        <Box sx={{ width: 60, height: 60, bgcolor: alpha('#1A237E', 0.1), color: '#1A237E', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 3 }}>
          <RegisterIcon />
        </Box>
        
        <Typography variant="h4" fontWeight="900" color="#1A237E" gutterBottom>Create Admin</Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 4 }}>Add a new authorized administrator to the system</Typography>
        
        <form onSubmit={handleRegister}>
          <Stack spacing={3}>
            <TextField 
              fullWidth 
              label="Email" 
              variant="outlined"
              onChange={(e) => setEmail(e.target.value)} 
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
            <TextField 
              fullWidth 
              type="password" 
              label="Password" 
              variant="outlined"
              onChange={(e) => setPassword(e.target.value)} 
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
            <Button 
              fullWidth 
              type="submit" 
              variant="contained" 
              sx={{ 
                bgcolor: '#1A237E', 
                py: 1.5, 
                borderRadius: '12px', 
                fontWeight: 700,
                boxShadow: '0 8px 20px rgba(26, 35, 126, 0.2)',
                textTransform: 'none'
              }}
            >
              Register Admin
            </Button>

            {/* --- TEXT NAVIGATION LINK --- */}
            <Button 
              variant="text" 
              onClick={() => navigate('/')}
              sx={{ color: 'text.secondary', textTransform: 'none', fontWeight: 600 }}
            >
              Back to Dashboard
            </Button>
          </Stack>
        </form>
      </Paper>

      {/* SUCCESS MESSAGE */}
      <Snackbar open={successOpen} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="success" variant="filled" sx={{ borderRadius: '12px' }}>
          New Administrator Created Successfully!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Register;
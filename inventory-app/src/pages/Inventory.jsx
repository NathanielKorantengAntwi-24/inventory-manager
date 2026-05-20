import React, { useState } from 'react';
import { Box, Button, Typography, Toolbar, Container } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import Sidebar from '../components/Sidebar';
import InventoryTable from '../components/InventoryTable';
import AddItemModal from '../components/AddItemModal';

const Inventory = () => {
  const [modalOpen, setModalOpen] = useState(false);
  // NEW: State to control sidebar collapse
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <Box sx={{ display: 'flex' }}>
      {/* 1. Sidebar now receives state and toggle function */}
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      {/* 2. Main Content Area now has a dynamic width */}
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          p: 3, 
          backgroundColor: '#f5f5f5', 
          minHeight: '100vh',
          // Smooth transition when sidebar moves
          transition: (theme) => theme.transitions.create(['margin', 'width'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        <Toolbar /> 
        
        <Container maxWidth="xl"> {/* Changed from lg to xl to use more space */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Box>
              <Typography variant="h4" fontWeight="bold" color="primary">
                Stock Management
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Manage your commodities, opening stock, and usage.
              </Typography>
            </Box>

            <Button 
              variant="contained" 
              startIcon={<AddIcon />} 
              onClick={() => setModalOpen(true)}
              sx={{ borderRadius: 2, px: 3 }}
            >
              Add New Item
            </Button>
          </Box>

          {/* 3. The Table will now automatically stretch to fill the container */}
          <InventoryTable />

          {/* 4. Modal remains the same */}
          <AddItemModal 
            open={modalOpen} 
            handleClose={() => setModalOpen(false)} 
          />
        </Container>
      </Box>
    </Box>
  );
};

export default Inventory;
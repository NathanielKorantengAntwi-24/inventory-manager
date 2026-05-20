import React, { useState } from 'react';
import { db } from '../firebase/firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  Button, TextField, Dialog, DialogActions, 
  DialogContent, DialogTitle, Grid, IconButton, 
  Typography, Box, Stack, alpha, CircularProgress 
} from '@mui/material';
import { 
  AddCircleOutline as AddIcon, 
  DeleteOutline as DeleteIcon,
  PersonAddOutlined as PersonIcon,
  Inventory2Outlined as BoxIcon
} from '@mui/icons-material';

const AddItemModal = ({ open, handleClose }) => {
  // 1. Consolidated State for better performance
  const initialFormState = {
    itemName: '',
    unit: '',
    openingStock: '',
    lowStockThreshold: '',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [guests, setGuests] = useState([{ name: '', quantity: '' }]);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGuestChange = (index, field, value) => {
    const newGuests = [...guests];
    newGuests[index][field] = value;
    setGuests(newGuests);
  };

  const addGuestField = () => setGuests([...guests, { name: '', quantity: '' }]);
  
  const removeGuestField = (index) => {
    if (guests.length > 1) setGuests(guests.filter((_, i) => i !== index));
  };

  // 2. Real-time Logic Calculation
  const totalIssued = guests.reduce((sum, g) => sum + (Number(g.quantity) || 0), 0);
  const currentBalance = (Number(formData.openingStock) || 0) - totalIssued;

  const handleSubmit = async () => {
    // Basic Validation
    if (!formData.itemName || !formData.unit || !formData.openingStock) {
      alert("Please fill in all required commodity details.");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "inventory"), {
        itemName: formData.itemName.trim(),
        unit: formData.unit.trim(),
        openingStock: Number(formData.openingStock),
        lowStockThreshold: Number(formData.lowStockThreshold) || 0,
        // Only save guests who have a name entered
        issuedLogs: guests.filter(g => g.name.trim() !== ''), 
        quantityIssued: totalIssued,
        createdAt: serverTimestamp() // Use server-side time for consistency
      });

      handleClose();
      // 3. Clean Reset
      setFormData(initialFormState);
      setGuests([{ name: '', quantity: '' }]);
    } catch (error) {
      console.error("Submission failed: ", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm" 
      PaperProps={{ sx: { borderRadius: '24px' } }}>
      
      <DialogTitle sx={{ fontWeight: 900, color: '#1A237E', textAlign: 'center', pt: 3 }}>
        <BoxIcon sx={{ verticalAlign: 'middle', mr: 1, mb: 0.5 }} />
        Register Commodity
      </DialogTitle>

      <DialogContent dividers sx={{ border: 'none' }}>
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <TextField fullWidth label="Item Name" name="itemName" value={formData.itemName} onChange={handleInputChange} placeholder="e.g. Chicken" />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Unit" name="unit" value={formData.unit} onChange={handleInputChange} placeholder="e.g. Boxes" />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth type="number" label="Threshold (Low Limit)" name="lowStockThreshold" value={formData.lowStockThreshold} onChange={handleInputChange} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth type="number" label="Opening Stock" name="openingStock" value={formData.openingStock} onChange={handleInputChange} />
          </Grid>
          
          {/* 4. Live Balance Insight */}
          <Grid item xs={12} sm={6}>
            <Box sx={{ p: 1.5, bgcolor: alpha('#1A237E', 0.05), borderRadius: '12px', border: '1px solid', borderColor: alpha('#1A237E', 0.1) }}>
              <Typography variant="caption" fontWeight="bold" color="textSecondary">LIVE BALANCE PREVIEW</Typography>
              <Typography variant="h6" fontWeight="900" color={currentBalance < 0 ? 'error' : 'primary'}>
                {currentBalance} <small style={{ fontSize: '0.8rem' }}>{formData.unit}</small>
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ p: 2, bgcolor: '#F8F9FA', borderRadius: '16px', border: '1px dashed #BDBDBD' }}>
              <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
                <Typography variant="subtitle2" fontWeight="800" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PersonIcon fontSize="small" color="primary" /> Distribution Log
                </Typography>
                <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={addGuestField} disableElevation sx={{ borderRadius: '8px', textTransform: 'none' }}>
                  Add Guest
                </Button>
              </Stack>
              
              <Stack spacing={1.5}>
                {guests.map((guest, index) => (
                  <Box key={index} sx={{ display: 'flex', gap: 1.5 }}>
                    <TextField fullWidth size="small" label="Guest Name" value={guest.name} onChange={(e) => handleGuestChange(index, 'name', e.target.value)} />
                    <TextField size="small" type="number" label="Qty" sx={{ width: '120px' }} value={guest.quantity} onChange={(e) => handleGuestChange(index, 'quantity', e.target.value)} />
                    <IconButton color="error" onClick={() => removeGuestField(index)} disabled={guests.length === 1}>
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                ))}
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={handleClose} disabled={loading} color="inherit" sx={{ fontWeight: 700 }}>Cancel</Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          disabled={loading}
          sx={{ 
            bgcolor: '#1A237E', 
            px: 4, 
            borderRadius: '12px', 
            fontWeight: 800,
            '&:hover': { bgcolor: '#0D47A1' }
          }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : "Save Commodity"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddItemModal;
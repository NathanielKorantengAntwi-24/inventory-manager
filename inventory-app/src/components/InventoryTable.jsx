import React, { useState, useEffect } from 'react';
import { db } from '../firebase/firebaseConfig';
import { collection, onSnapshot, query, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { DataGrid } from '@mui/x-data-grid';
import { 
  Box, Chip, Typography, Paper, IconButton, Tooltip, 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Button, TextField, Grid, Stack, Divider, alpha 
} from '@mui/material';
import { 
  DeleteOutline as DeleteIcon, 
  EditOutlined as EditIcon, 
  PersonOutline as PersonIcon,
  HistoryRounded as HistoryIcon,
  AddCircleOutlineRounded as AddIcon,
  AssignmentOutlined as LedgerIcon
} from '@mui/icons-material';

const InventoryTable = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [newGuest, setNewGuest] = useState({ name: '', quantity: '' });

  useEffect(() => {
    const q = query(collection(db, "inventory"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((doc, index) => ({ 
        id: doc.id, 
        no: index + 1,
        ...doc.data() 
      }));
      setRows(items);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this item? This action is permanent.")) {
      try {
        await deleteDoc(doc(db, "inventory", id));
      } catch (error) { console.error(error); }
    }
  };

  const handleEditOpen = (item) => {
    setSelectedItem({ ...item, issuedLogs: item.issuedLogs || [] });
    setNewGuest({ name: '', quantity: '' });
    setEditDialogOpen(true);
  };

  const addNewLog = () => {
    if (!newGuest.name || !newGuest.quantity) return;
    const updatedLogs = [...selectedItem.issuedLogs, { ...newGuest, quantity: Number(newGuest.quantity) }];
    const newTotalIssued = updatedLogs.reduce((sum, log) => sum + (Number(log.quantity) || 0), 0);
    setSelectedItem({ ...selectedItem, issuedLogs: updatedLogs, quantityIssued: newTotalIssued });
    setNewGuest({ name: '', quantity: '' });
  };

  const removeLog = (index) => {
    const updatedLogs = [...selectedItem.issuedLogs];
    updatedLogs.splice(index, 1);
    const newTotalIssued = updatedLogs.reduce((sum, log) => sum + (Number(log.quantity) || 0), 0);
    setSelectedItem({ ...selectedItem, issuedLogs: updatedLogs, quantityIssued: newTotalIssued });
  };

  const handleUpdate = async () => {
    try {
      const itemRef = doc(db, "inventory", selectedItem.id);
      await updateDoc(itemRef, {
        itemName: selectedItem.itemName,
        unit: selectedItem.unit,
        openingStock: Number(selectedItem.openingStock),
        quantityIssued: Number(selectedItem.quantityIssued),
        lowStockThreshold: Number(selectedItem.lowStockThreshold),
        issuedLogs: selectedItem.issuedLogs
      });
      setEditDialogOpen(false);
    } catch (error) { console.error(error); }
  };

  const columns = [
    { 
      field: 'no', 
      headerName: '#', 
      width: 60,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.disabled' }}>
          {params.value.toString().padStart(2, '0')}
        </Typography>
      )
    },
    { 
      field: 'itemName', 
      headerName: 'Commodity', 
      flex: 1.2, 
      minWidth: 150,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1A237E' }}>
          {params.value}
        </Typography>
      )
    },
    { field: 'unit', headerName: 'Unit', width: 90 },
    { 
      field: 'lowStockThreshold', 
      headerName: 'Threshold', 
      width: 100,
      renderCell: (params) => (
        <Box sx={{ px: 1.5, py: 0.5, borderRadius: 1, bgcolor: alpha('#FF9800', 0.1), color: '#E65100', fontWeight: 'bold', fontSize: '0.75rem' }}>
          {params.value}
        </Box>
      )
    },
    { 
      field: 'issuedLogs', 
      headerName: 'Distribution History', 
      flex: 2, 
      minWidth: 250,
      renderCell: (params) => {
        const logs = params.value || [];
        if (logs.length === 0) return <Typography variant="caption" color="text.disabled">No transactions</Typography>;
        return (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, py: 1 }}>
            {logs.map((log, index) => (
              <Chip 
                key={index}
                icon={<PersonIcon sx={{ fontSize: '14px !important' }} />}
                label={`${log.name}: ${log.quantity}`}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.7rem', borderColor: alpha('#1A237E', 0.2), bgcolor: alpha('#F8F9FA', 0.5) }}
              />
            ))}
          </Box>
        );
      }
    },
    { 
      field: 'openingStock', 
      headerName: 'Opening', 
      type: 'number', 
      width: 90,
      renderCell: (params) => <Typography variant="body2" sx={{ color: 'text.secondary' }}>{params.value}</Typography>
    },
    { 
      field: 'quantityIssued', 
      headerName: 'Issued', 
      type: 'number', 
      width: 90,
      renderCell: (params) => <Typography variant="body2" sx={{ color: '#d32f2f', fontWeight: 500 }}>-{params.value}</Typography>
    },
    { 
      field: 'stockBalance', 
      headerName: 'Balance', 
      width: 100,
      valueGetter: (value, row) => Number(row.openingStock) - Number(row.quantityIssued),
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 900, color: params.row.openingStock - params.row.quantityIssued <= params.row.lowStockThreshold ? '#d32f2f' : '#2e7d32' }}>
          {params.value}
        </Typography>
      )
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 110,
      renderCell: (params) => {
        const balance = Number(params.row.openingStock) - Number(params.row.quantityIssued);
        const isLow = balance <= Number(params.row.lowStockThreshold);
        return (
          <Chip 
            label={isLow ? "LOW STOCK" : "OKAY"} 
            size="small" 
            sx={{ 
              backgroundColor: isLow ? alpha('#EF5350', 0.1) : alpha('#43A047', 0.1), 
              color: isLow ? '#C62828' : '#2E7D32', 
              fontWeight: 800,
              fontSize: '0.65rem',
              textTransform: 'uppercase',
              border: `1px solid ${isLow ? alpha('#EF5350', 0.2) : alpha('#43A047', 0.2)}`
            }} 
          />
        );
      }
    },
    { 
      field: 'actions', 
      headerName: 'Actions', 
      width: 110, 
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Edit Entry">
            <IconButton size="small" onClick={() => handleEditOpen(params.row)} sx={{ color: '#1A237E' }}><EditIcon fontSize="small" /></IconButton>
          </Tooltip>
          <Tooltip title="Delete Item">
            <IconButton size="small" onClick={() => handleDelete(params.row.id)} sx={{ color: '#EF5350' }}><DeleteIcon fontSize="small" /></IconButton>
          </Tooltip>
        </Stack>
      )
    }
  ];

  return (
    <Paper elevation={0} sx={{ p: 0, mt: 3, borderRadius: '16px', border: '1px solid', borderColor: alpha('#1A237E', 0.1), overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.04)' }}>
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 1.5, bgcolor: alpha('#1A237E', 0.02) }}>
        <LedgerIcon sx={{ color: '#1A237E' }} />
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#1A237E', letterSpacing: -0.5 }}>
          Inventory Ledger
        </Typography>
      </Box>
      <Divider />
      <Box sx={{ height: 600, width: '100%', '& .MuiDataGrid-columnHeaders': { bgcolor: alpha('#F8F9FA', 1), borderBottom: '2px solid', borderColor: alpha('#1A237E', 0.05) } }}>
        <DataGrid 
          rows={rows} 
          columns={columns} 
          loading={loading} 
          disableRowSelectionOnClick 
          getRowHeight={() => 'auto'}
          sx={{ 
            border: 'none',
            '& .MuiDataGrid-cell': { borderColor: alpha('#1A237E', 0.05), py: 1.5 },
            '& .MuiDataGrid-row:hover': { bgcolor: alpha('#1A237E', 0.02) }
          }}
        />
      </Box>

      {/* EDIT MODAL */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} fullWidth maxWidth="md" PaperProps={{ sx: { borderRadius: '20px', p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 900, color: '#1A237E', pb: 0 }}>Manage Commodity & History</DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Grid container spacing={4}>
            <Grid item xs={12} md={5}>
              <Typography variant="overline" sx={{ fontWeight: 800, color: 'text.secondary' }}>General Details</Typography>
              <Stack spacing={2.5} sx={{ mt: 1.5 }}>
                <TextField label="Item Name" fullWidth variant="outlined" value={selectedItem?.itemName || ''} onChange={(e) => setSelectedItem({...selectedItem, itemName: e.target.value})} />
                <TextField label="Unit" fullWidth variant="outlined" value={selectedItem?.unit || ''} onChange={(e) => setSelectedItem({...selectedItem, unit: e.target.value})} />
                <TextField label="Opening Stock" type="number" fullWidth variant="outlined" value={selectedItem?.openingStock || 0} onChange={(e) => setSelectedItem({...selectedItem, openingStock: e.target.value})} />
                <TextField label="Low Limit (Threshold)" type="number" fullWidth variant="outlined" value={selectedItem?.lowStockThreshold || 0} onChange={(e) => setSelectedItem({...selectedItem, lowStockThreshold: e.target.value})} />
              </Stack>
            </Grid>

            <Grid item xs={12} md={7}>
              <Typography variant="overline" sx={{ fontWeight: 800, color: 'text.secondary' }}>Distribution History</Typography>
              <Box sx={{ mt: 1.5, p: 2, bgcolor: alpha('#1A237E', 0.03), borderRadius: '12px', border: '1px dashed', borderColor: alpha('#1A237E', 0.2) }}>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1 }}>Add New Distribution Entry</Typography>
                <Stack direction="row" spacing={1}>
                  <TextField size="small" label="Guest" value={newGuest.name} onChange={(e) => setNewGuest({...newGuest, name: e.target.value})} />
                  <TextField size="small" type="number" label="Qty" sx={{ width: 90 }} value={newGuest.quantity} onChange={(e) => setNewGuest({...newGuest, quantity: e.target.value})} />
                  <Button variant="contained" disableElevation size="small" startIcon={<AddIcon />} onClick={addNewLog} sx={{ bgcolor: '#1A237E' }}>Add</Button>
                </Stack>
              </Box>

              <Paper variant="outlined" sx={{ mt: 2, maxHeight: 180, overflowY: 'auto', borderRadius: '12px', bgcolor: '#fff' }}>
                {selectedItem?.issuedLogs?.length > 0 ? (
                  selectedItem.issuedLogs.map((log, index) => (
                    <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, borderBottom: '1px solid', borderColor: '#f0f0f0' }}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{log.name}</Typography>
                        <Typography variant="caption" color="text.secondary">Quantity Issued: {log.quantity}</Typography>
                      </Box>
                      <IconButton size="small" color="error" onClick={() => removeLog(index)}><DeleteIcon fontSize="small" /></IconButton>
                    </Box>
                  ))
                ) : (
                  <Box sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="caption" color="text.disabled">No distribution logs available.</Typography>
                  </Box>
                )}
              </Paper>
              
              <Box sx={{ mt: 2, p: 2, bgcolor: '#1A237E', borderRadius: '12px', color: '#fff', textAlign: 'right' }}>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>Current Total Issued</Typography>
                <Typography variant="h5" sx={{ fontWeight: 900 }}>{selectedItem?.quantityIssued || 0}</Typography>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setEditDialogOpen(false)} color="inherit" sx={{ fontWeight: 700 }}>Discard</Button>
          <Button onClick={handleUpdate} variant="contained" sx={{ bgcolor: '#1A237E', px: 4, py: 1, borderRadius: '10px', fontWeight: 700 }}>Update Ledger</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default InventoryTable;
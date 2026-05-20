import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Box, Typography, Toolbar, Container, Paper, Stack, 
  Divider, Grid, Button, Table, Chip, Card, CardContent,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, alpha
} from '@mui/material';
import { 
  PictureAsPdf as PdfIcon,
  Search as SearchIcon,
  PersonOutline as PersonIcon,
  HistoryEduOutlined as HistoryIcon,
  Inventory2Outlined as StockIcon,
  WarningAmberRounded as WarningIcon,
  CheckCircleOutlineRounded as SuccessIcon,
  AssessmentOutlined as ChartIcon,
  InfoOutlined as InfoIcon,
  UpdateOutlined as TimeIcon,
  ErrorOutline as ErrorIcon,
  OutboundOutlined as IssuedIcon
} from '@mui/icons-material';
import { 
  ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, 
  ResponsiveContainer, CartesianGrid, Cell, PieChart, Pie, Legend
} from 'recharts';
import Sidebar from '../components/Sidebar';
import { db } from '../firebase/firebaseConfig';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// --- ENHANCED HOVER TOOLTIP ---
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isLow = data.balance <= data.limit;
    const reorderGap = data.limit - data.balance;

    return (
      <Paper elevation={15} sx={{ p: 0, borderRadius: '16px', overflow: 'hidden', minWidth: 320, border: 'none' }}>
        <Box sx={{ bgcolor: '#1A237E', p: 1.5, color: '#fff', display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="subtitle2" fontWeight="800">{data.name}</Typography>
          <Typography variant="caption" sx={{ opacity: 0.8 }}>{data.unit}</Typography>
        </Box>
        <Box sx={{ p: 2 }}>
          <Stack spacing={1.5}>
            <Box sx={{ 
              p: 1.5, borderRadius: '12px', textAlign: 'center',
              bgcolor: alpha(data.color, 0.1), border: `1.5px solid ${data.color}` 
            }}>
              <Stack direction="row" spacing={1} justifyContent="center" alignItems="center" sx={{ mb: 0.5 }}>
                {isLow ? <ErrorIcon sx={{ fontSize: 18, color: data.color }} /> : <SuccessIcon sx={{ fontSize: 18, color: data.color }} />}
                <Typography variant="caption" fontWeight="900" sx={{ color: data.color, letterSpacing: 1 }}>
                  {isLow ? "STATUS: LOW STOCK" : "STATUS: OKAY"}
                </Typography>
              </Stack>
              <Typography variant="subtitle2" fontWeight="900" color={data.color}>
                {isLow ? "REORDER IMMEDIATELY" : "STOCK LEVELS ADEQUATE"}
              </Typography>
              {isLow && (
                <Typography variant="caption" sx={{ color: data.color, fontWeight: 'bold' }}>
                  Shortfall: {reorderGap} {data.unit}
                </Typography>
              )}
            </Box>

            <Grid container>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Threshold Set</Typography>
                <Typography variant="body2" fontWeight="800" color="#FF9800">{data.limit}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="textSecondary">Current Balance</Typography>
                <Typography variant="body2" fontWeight="800" color={data.color}>{data.balance}</Typography>
              </Grid>
            </Grid>

            <Divider />
            
            <Typography variant="caption" fontWeight="900" color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <HistoryIcon sx={{ fontSize: 16 }} /> ISSUE HISTORY ({data.issuedLogs?.length || 0})
            </Typography>
            <Box sx={{ maxHeight: 100, overflowY: 'auto', pr: 1 }}>
              {data.issuedLogs && data.issuedLogs.map((log, idx) => (
                <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5, p: 0.5, bgcolor: '#f8f9fa', borderRadius: '4px' }}>
                  <Typography variant="caption" fontWeight="600">{log.name}</Typography>
                  <Typography variant="caption" fontWeight="800" color="error.dark">-{log.quantity}</Typography>
                </Box>
              ))}
            </Box>
          </Stack>
        </Box>
      </Paper>
    );
  }
  return null;
};

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [inventoryData, setInventoryData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());
  const { user } = useAuth(); 
  const reportRef = useRef();

  // DERIVE NAME FROM EMAIL: user@company.com -> User
  const adminName = useMemo(() => {
    if (!user?.email) return "Administrator";
    const namePart = user.email.split('@')[0];
    return namePart.charAt(0).toUpperCase() + namePart.slice(1);
  }, [user]);

  useEffect(() => {
    const q = query(collection(db, "inventory"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((doc, index) => {
        const d = doc.data();
        const opening = Number(d.openingStock) || 0;
        const issued = Number(d.quantityIssued) || 0;
        const balance = opening - issued;
        const limit = Number(d.lowStockThreshold) || 0;
        return {
          id: doc.id,
          no: index + 1,
          name: d.itemName || "Unnamed Item",
          opening, issued, issuedLogs: d.issuedLogs || [],
          limit, balance, unit: d.unit || 'Units',
          color: balance <= limit ? '#f44336' : '#2E7D32' 
        };
      });
      setInventoryData(items);
      setLastUpdated(new Date().toLocaleTimeString());
    });
    return () => unsubscribe();
  }, []);

  const filteredData = useMemo(() => 
    inventoryData.filter(i => (i.name || "").toLowerCase().includes(searchTerm.toLowerCase())),
  [inventoryData, searchTerm]);

  const stats = useMemo(() => {
    const low = inventoryData.filter(i => i.balance <= i.limit).length;
    return {
      total: inventoryData.length,
      low,
      okay: inventoryData.length - low,
      totalIssued: inventoryData.reduce((acc, curr) => acc + curr.issued, 0)
    };
  }, [inventoryData]);

  const pieData = [
    { name: 'Low stock', value: stats.low, fill: '#f44336' },
    { name: 'OKay', value: stats.okay, fill: '#2E7D32' }
  ];

  const downloadPDF = async () => {
    const element = reportRef.current;
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    pdf.addImage(imgData, 'PNG', 0, 0, 210, (canvas.height * 210) / canvas.width);
    pdf.save(`Executive_Inventory_Report.pdf`);
  };

  return (
    <Box sx={{ display: 'flex', bgcolor: '#F4F7FC', minHeight: '100vh' }}>
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      <Box component="main" sx={{ flexGrow: 1, p: 4, width: '100%' }}>
        <Toolbar />
        <Container maxWidth="xl">
          
          <Box sx={{ mb: 5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="h3" fontWeight="900" color="#1A237E" sx={{ letterSpacing: '-1.5px' }}>
                  Welcome back, {adminName}
                </Typography>
                <Stack direction="row" spacing={3} sx={{ mt: 1 }}>
                  <Typography variant="body1" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <InfoIcon sx={{ fontSize: 18, color: '#1A237E' }} /> 
                    {stats.low > 0 
                      ? `Alert: ${stats.low} items require your immediate procurement action.` 
                      : "System Health: All stock levels are within optimal parameters."}
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#00C853', fontWeight: 'bold' }}>
                    <TimeIcon sx={{ fontSize: 16 }} /> Last Synced: {lastUpdated}
                  </Typography>
                </Stack>
              </Box>
              <Stack direction="row" spacing={2}>
                <TextField 
                  placeholder="Search item..." size="small"
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />, sx: { borderRadius: '12px', bgcolor: '#fff' } }}
                />
                <Button variant="contained" startIcon={<PdfIcon />} onClick={downloadPDF} sx={{ borderRadius: '12px', bgcolor: '#1A237E', px: 3, textTransform: 'none', fontWeight: 'bold' }}>Export Report</Button>
              </Stack>
            </Stack>
          </Box>

          <div ref={reportRef} style={{ padding: '2px' }}>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              {[
                { label: 'TOTAL CATALOG', val: stats.total, col: '#1A237E', icon: <StockIcon />, sub: "Active Commodities" },
                { label: 'QUANTITY ISSUED', val: stats.totalIssued, col: '#FF9800', icon: <IssuedIcon />, sub: "Cumulative Turnover" },
                { label: 'STOCK ALERTS', val: stats.low, col: '#f44336', icon: <WarningIcon />, sub: "Needs Reorder" },
                { label: 'OPTIMAL', val: stats.okay, col: '#2E7D32', icon: <SuccessIcon />, sub: "Okay" }
              ].map((card, i) => (
                <Grid item xs={12} sm={6} md={3} key={i}>
                  <Card elevation={0} sx={{ borderRadius: '24px', border: '1px solid #E0E0E0', height: '100%' }}>
                    <CardContent sx={{ p: 3 }}>
                      <Stack direction="row" justifyContent="space-between">
                        <Box>
                          <Typography variant="caption" color="textSecondary" fontWeight="bold" sx={{ letterSpacing: 1 }}>{card.label}</Typography>
                          <Typography variant="h4" fontWeight="900" sx={{ color: card.col, my: 0.5 }}>{card.val}</Typography>
                          <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.7rem' }}>{card.sub}</Typography>
                        </Box>
                        <Box sx={{ p: 1, height: 'fit-content', borderRadius: '12px', bgcolor: alpha(card.col, 0.1), color: card.col }}>
                          {card.icon}
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Grid container spacing={4} sx={{ mb: 4 }}>
              <Grid item xs={12} lg={8}>
                <Paper sx={{ p: 4, borderRadius: '32px', boxShadow: '0 12px 40px rgba(0,0,0,0.04)', height: 500 }} elevation={0}>
                  <Typography variant="h6" fontWeight="800" sx={{ mb: 4 }}>Stock Levels vs Reorder Threshold</Typography>
                  <Box sx={{ height: 350, width: '100%', minHeight: 350 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={filteredData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E0E0E0" />
                        <XAxis dataKey="name" tick={{fontSize: 11, fontWeight: 600}} />
                        <YAxis />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="balance" radius={[10, 10, 0, 0]} barSize={40}>
                          {filteredData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                        </Bar>
                        <Line type="monotone" dataKey="limit" stroke="#FF9800" strokeWidth={4} dot={{ r: 6, fill: '#FF9800', stroke: '#fff', strokeWidth: 2 }} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </Box>
                </Paper>
              </Grid>

              <Grid item xs={12} lg={4}>
                <Paper sx={{ p: 4, borderRadius: '32px', boxShadow: '0 12px 40px rgba(0,0,0,0.04)', height: 500 }} elevation={0}>
                  <Typography variant="h6" fontWeight="800" sx={{ mb: 4 }}>Overall Supply Status</Typography>
                  <Box sx={{ height: 350, width: '100%', minHeight: 350 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} innerRadius={90} outerRadius={120} paddingAngle={8} dataKey="value">
                          {pieData.map((entry, index) => <Cell key={index} fill={entry.fill} stroke="none" />)}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                </Paper>
              </Grid>

              <Grid item xs={12}>
                <TableContainer component={Paper} sx={{ borderRadius: '32px', boxShadow: '0 10px 30px rgba(0,0,0,0.04)' }}>
                  <Box sx={{ p: 3, bgcolor: alpha('#1A237E', 0.03), borderBottom: '1px solid #EEE' }}>
                    <Typography variant="h6" fontWeight="800">Interpretive Commodity Audit Trail</Typography>
                  </Box>
                  <Table>
                    <TableHead sx={{ bgcolor: '#F9FAFB' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: '800' }}>No</TableCell>
                        <TableCell sx={{ fontWeight: '800' }}>ITEM</TableCell>
                        <TableCell align="center" sx={{ fontWeight: '800' }}>OPENING</TableCell>
                        <TableCell align="center" sx={{ fontWeight: '800' }}>ISSUED</TableCell>
                        <TableCell align="center" sx={{ fontWeight: '800' }}>LIMIT</TableCell>
                        <TableCell sx={{ fontWeight: '800' }}>DISTRIBUTION LEDGER</TableCell>
                        <TableCell align="center" sx={{ fontWeight: '800' }}>BALANCE</TableCell>
                        <TableCell align="center" sx={{ fontWeight: '800' }}>STATUS</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredData.map((row) => (
                        <TableRow key={row.id} hover>
                          <TableCell sx={{ color: 'text.secondary', fontWeight: 'bold' }}>{row.no}</TableCell>
                          <TableCell sx={{ fontWeight: '800', color: '#1A237E' }}>{row.name} ({row.unit})</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 600 }}>{row.opening}</TableCell>
                          <TableCell align="center" sx={{ color: 'error.main', fontWeight: 'bold' }}>-{row.issued}</TableCell>
                          <TableCell align="center" sx={{ color: '#FF9800', fontWeight: 'bold' }}>{row.limit}</TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {row.issuedLogs.map((log, i) => (
                                <Chip key={i} label={`${log.name}: ${log.quantity}`} size="small" variant="outlined" sx={{ fontSize: '0.65rem', borderStyle: 'dashed' }} />
                              ))}
                            </Box>
                          </TableCell>
                          <TableCell align="center" sx={{ fontWeight: '900', color: row.color, fontSize: '1.1rem' }}>{row.balance}</TableCell>
                          <TableCell align="center">
                            <Box sx={{ 
                              display: 'inline-block', px: 2, py: 0.5, borderRadius: '10px', 
                              bgcolor: alpha(row.color, 0.1), color: row.color, fontWeight: '900', fontSize: '0.65rem' 
                            }}>
                              {row.balance <= row.limit ? "REORDER" : "OKAY"}
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>
            </Grid>
          </div>
        </Container>
      </Box>
    </Box>
  );
};

export default Dashboard;
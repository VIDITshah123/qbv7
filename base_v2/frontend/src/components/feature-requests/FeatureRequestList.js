import React, { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Select, MenuItem, TextField, TableSortLabel, TablePagination } from '@mui/material';
import { featureRequestAPI } from '../../services/api';
import { toast } from 'react-toastify';

const FeatureRequestList = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderBy, setOrderBy] = useState('created_at');
  const [order, setOrder] = useState('desc'); // 'asc' | 'desc'
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await featureRequestAPI.getRequests();
        setRequests(response.data);
      } catch (error) {
        // Error is handled by the interceptor
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  // Sorting helpers
  const getComparator = (ord, key) => {
    return (a, b) => {
      const va = a?.[key];
      const vb = b?.[key];
      if (va == null && vb == null) return 0;
      if (va == null) return ord === 'asc' ? -1 : 1;
      if (vb == null) return ord === 'asc' ? 1 : -1;
      if (typeof va === 'string' && typeof vb === 'string') {
        return ord === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      }
      if (va < vb) return ord === 'asc' ? -1 : 1;
      if (va > vb) return ord === 'asc' ? 1 : -1;
      return 0;
    };
  };

  const sortedRequests = useMemo(() => {
    const arr = [...requests];
    arr.sort(getComparator(order, orderBy));
    return arr;
  }, [requests, order, orderBy]);

  const pagedRequests = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedRequests.slice(start, start + rowsPerPage);
  }, [sortedRequests, page, rowsPerPage]);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleStatusChange = async (id, status) => {
    try {
      const updatedRequest = await featureRequestAPI.updateRequest(id, { status });
      setRequests(requests.map(req => (req.feature_request_id === id ? updatedRequest.data : req)));
      toast.success('Status updated successfully!');
    } catch (error) {
      // Error is handled by the interceptor
    }
  };

  const handleDenialReasonChange = async (id, denial_reason) => {
    try {
        const updatedRequest = await featureRequestAPI.updateRequest(id, { denial_reason });
        setRequests(requests.map(req => (req.feature_request_id === id ? updatedRequest.data : req)));
        toast.success('Denial reason updated successfully!');
      } catch (error) {
        // Error is handled by the interceptor
      }
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Feature Requests
      </Typography>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="feature requests table">
          <TableHead>
            <TableRow>
              <TableCell sortDirection={orderBy === 'feature_name' ? order : false}>
                <TableSortLabel
                  active={orderBy === 'feature_name'}
                  direction={orderBy === 'feature_name' ? order : 'asc'}
                  onClick={() => handleRequestSort('feature_name')}
                >
                  Feature Name
                </TableSortLabel>
              </TableCell>
              <TableCell>Description</TableCell>
              <TableCell sortDirection={orderBy === 'priority' ? order : false}>
                <TableSortLabel
                  active={orderBy === 'priority'}
                  direction={orderBy === 'priority' ? order : 'asc'}
                  onClick={() => handleRequestSort('priority')}
                >
                  Priority
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={orderBy === 'status' ? order : false}>
                <TableSortLabel
                  active={orderBy === 'status'}
                  direction={orderBy === 'status' ? order : 'asc'}
                  onClick={() => handleRequestSort('status')}
                >
                  Status
                </TableSortLabel>
              </TableCell>
              <TableCell>Denial Reason</TableCell>
              <TableCell sortDirection={orderBy === 'created_at' ? order : false}>
                <TableSortLabel
                  active={orderBy === 'created_at'}
                  direction={orderBy === 'created_at' ? order : 'asc'}
                  onClick={() => handleRequestSort('created_at')}
                >
                  Created
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pagedRequests.map((req) => (
              <TableRow key={req.feature_request_id}>
                <TableCell>{req.feature_name}</TableCell>
                <TableCell>{req.feature_description}</TableCell>
                <TableCell>{req.priority}</TableCell>
                <TableCell>
                  <Select
                    value={req.status}
                    onChange={(e) => handleStatusChange(req.feature_request_id, e.target.value)}
                    displayEmpty
                    inputProps={{ 'aria-label': 'Without label' }}
                  >
                    <MenuItem value="requested">Requested</MenuItem>
                    <MenuItem value="reviewed">Reviewed</MenuItem>
                    <MenuItem value="approved">Approved</MenuItem>
                    <MenuItem value="denied">Denied</MenuItem>
                    <MenuItem value="under_implementation">Under Implementation</MenuItem>
                    <MenuItem value="implemented">Implemented</MenuItem>
                  </Select>
                </TableCell>
                <TableCell>
                  {req.status === 'denied' && (
                    <TextField
                      defaultValue={req.denial_reason}
                      onBlur={(e) => handleDenialReasonChange(req.feature_request_id, e.target.value)}
                      variant="standard"
                    />
                  )}
                </TableCell>
                <TableCell>
                  {req.created_at ? new Date(req.created_at).toLocaleString() : '-'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={requests.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 25, 50]}
      />
    </Box>
  );
};

export default FeatureRequestList;

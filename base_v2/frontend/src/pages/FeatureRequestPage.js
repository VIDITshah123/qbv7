import React from 'react';
import { Container, Paper, Box, Divider } from '@mui/material';
import FeatureRequestForm from '../components/feature-requests/FeatureRequestForm';
import FeatureRequestList from '../components/feature-requests/FeatureRequestList';

const FeatureRequestPage = () => {
  return (
    <Container component="main" maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3}>
        <Box p={3}>
          <FeatureRequestForm />
        </Box>
      </Paper>
      <Box mt={3}>
        <Paper elevation={1}>
          <Box p={3}>
            <FeatureRequestList />
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default FeatureRequestPage;

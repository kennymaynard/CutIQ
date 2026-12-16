const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const nutritionRoutes = require('./routes/nutrition');
const healthRoutes = require('./routes/health');

// Routes
app.use('/api/nutrition', nutritionRoutes);
app.use('/api/health', healthRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'CutIQ Backend is running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!', message: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 CutIQ API Server running on port ${PORT}`);
  console.log(`📍 http://localhost:${PORT}`);
});

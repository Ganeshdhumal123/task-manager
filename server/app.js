const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Enable CORS so the React client can communicate with the API
app.use(cors());

// Parse incoming JSON request bodies
app.use(express.json());

// Simple health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Mount Task API routes
app.use('/api/tasks', taskRoutes);

// Handle unknown routes and centralized errors
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

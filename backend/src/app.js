/**
 * Setup Express: CORS, JSON parser, static uploads, routes /api, 404, error handler.
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());

// File hasil upload disimpan di backend/uploads dan diakses lewat /uploads/<nama-file>.
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api', routes);

app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));
app.use(errorMiddleware);

module.exports = app;

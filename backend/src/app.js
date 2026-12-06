const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const {rateLimit} = require('express-rate-limit');
const mongoose = require('mongoose');
const {connect, checkConfig} = require('./config');
const {ApiError, errors} = require('./middleware');
const {UPLOAD_DIR} = require('./middleware/upload');
const {userRouter, employeeRouter} = require('./routes');
const log = require('./utils/logger');
checkConfig();
const app = express();
app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', 1);
// cross-origin resource policy lets the React app (another origin) display images from /uploads.
app.use(helmet({crossOriginResourcePolicy: {policy: 'cross-origin'}}));
const allowedOrigins = process.env.CORS_ORIGIN.split(',').map(origin => origin.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['RateLimit', 'RateLimit-Policy', 'Retry-After'],
  maxAge: 600
}));
app.use((req, res, next) => {const start = Date.now(); res.on('finish', () => log('request', {method: req.method, path: req.path, status: res.statusCode, durationMs: Date.now() - start})); next();});
function limiter(limit) {return rateLimit({windowMs: Number(process.env.RATE_WINDOW_MS || 900000), limit, standardHeaders: 'draft-8', legacyHeaders: false, handler: (_req, _res, next) => next(new ApiError(429, 'RATE_LIMITED', 'Too many requests; retry after the rate limit window'))});}
app.use('/api', limiter(Number(process.env.API_RATE_LIMIT || 300)));
app.use(['/api/v1/user/login', '/api/v1/user/signup'], limiter(Number(process.env.AUTH_RATE_LIMIT || 20)));
app.use(express.json({limit: '16kb', strict: true}));
// Uploaded pictures: static only, no directory listing, never executed.
app.use('/uploads', express.static(UPLOAD_DIR, {index: false, dotfiles: 'deny', fallthrough: true, setHeaders: res => res.set('X-Content-Type-Options', 'nosniff')}));
app.get('/health', async (_req, res) => {
  try { await connect(); } catch { /* reported below */ }
  const database = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(database === 'connected' ? 200 : 503).json({success: database === 'connected', data: {status: database === 'connected' ? 'ok' : 'degraded', database, uptime_seconds: Math.floor(process.uptime())}});
});
app.use(async (_req, _res, next) => {await connect(); next();});
app.use('/api/v1/user', userRouter);
app.use('/api/v1/emp', employeeRouter);
app.use((_req, _res, next) => next(new ApiError(404, 'ROUTE_NOT_FOUND', 'Route not found')));
app.use(errors);
module.exports = app;

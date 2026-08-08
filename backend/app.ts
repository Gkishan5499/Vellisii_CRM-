import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';

// Routes Import
import apiRouter from './routes/api';

// Swagger Imports
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './config/swagger';

const app = express();

// Trust proxy settings for secure rate-limiting behind the proxy
app.set('trust proxy', 1);

// 1. GLOBAL MIDDLEWARES
app.use(helmet({
  contentSecurityPolicy: false, // Turned off CSP for preview frame flexibility
  crossOriginEmbedderPolicy: false
}));

// CORS Configuration
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  credentials: true
}));

// Compression for speed
app.use(compression());

// Logger
app.use(morgan('dev'));

// Payload Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookies Parsing
app.use(cookieParser());

// Static folder for temporary file uploads
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Simple API rate-limiter (relaxed for local development & portal testing)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000000, // Extremely high threshold to avoid blocking dev testing
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV !== 'production' || req.path.startsWith('/auth/login'),
  message: 'Too many requests from this IP. Please try again later.'
});
app.use('/api/', limiter);

// 2. MOUNT API & SWAGGER ROUTES
app.use('/api', apiRouter);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

export default app;

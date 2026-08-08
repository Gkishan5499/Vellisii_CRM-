import multer from 'multer';
import { Request } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { checkCloudinaryReady } from '../config/cloudinary';
import { AppError } from './errorHandler';
import fs from 'fs';
import path from 'path';

// Ensure standard uploads/ folder exists locally
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// File validation filters
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'video/mp4',
    'video/quicktime'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Invalid file format. Supported: Jpeg, Png, Gif, Pdf, Mp4, Mov.', 400));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB maximum payload size limit
  }
});

// Cloudinary streaming function
export const uploadToCloudinary = async (filePath: string, folder: string = 'villissi_crm'): Promise<string> => {
  if (!checkCloudinaryReady()) {
    // If Cloudinary not active, return a simulated path or relative static path
    console.warn(`☁️ [Cloudinary Mock Upload]: Saved file locally inside /uploads/ as fallback.`);
    return `/uploads/${path.basename(filePath)}`;
  }

  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder,
      resource_type: 'auto'
    });

    // Remove local file after streaming successfully to Cloudinary
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.warn('Failed to clean local temporary file:', err);
    }

    return result.secure_url;
  } catch (error: any) {
    console.error('💥 Cloudinary Upload Error:', error);
    // Return local fallback on failure so database entries still work
    return `/uploads/${path.basename(filePath)}`;
  }
};

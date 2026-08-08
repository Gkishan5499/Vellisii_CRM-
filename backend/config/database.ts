import mongoose from 'mongoose';

let isDbConnected = false;

export const connectDatabase = async (): Promise<boolean> => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('⚠️ MONGODB_URI is not defined in environment variables. Falling back to in-memory/JSON-file storage mode for sandbox preview.');
    isDbConnected = false;
    return false;
  }

  try {
    mongoose.set('bufferCommands', false);
    // Set a short timeout so that if the DB is unreachable, it fails fast instead of hanging the dev server
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
      connectTimeoutMS: 2500,
    });
    console.log('✅ Connected successfully to MongoDB instance for Vellisii Portal!');
    isDbConnected = true;
    return true;
  } catch (error: any) {
    console.error('⚠️ Failed to connect to MongoDB instance:', error.message || error);
    console.warn('👉 App will continue running in fallback mode using in-memory mock repository stores.');
    isDbConnected = false;
    return false;
  }
};

export const checkDatabaseConnection = (): boolean => {
  return isDbConnected && mongoose.connection.readyState === 1;
};

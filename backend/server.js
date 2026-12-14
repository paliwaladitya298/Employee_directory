import 'dotenv/config';
import app from './src/app.js';
import { connectDatabase } from './src/config/database.js';
import { configureCloudinary } from './src/config/cloudinary.js';

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET environment variable must be configured.');
    }

    await connectDatabase();
    configureCloudinary();

    app.listen(PORT, () => {
      console.log(`Employee Directory API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();

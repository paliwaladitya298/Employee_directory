import mongoose from 'mongoose';

export const connectDatabase = async (uri = process.env.MONGODB_URI) => {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined.');
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(uri, {
    autoIndex: true,
  });

  return connection;
};

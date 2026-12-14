import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

export const isCloudinaryConfigured = () => {
  if (process.env.NODE_ENV === 'test') {
    return false;
  }
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return false;
  }
  const placeholders = ['your_cloud_name', 'your_api_key', 'your_api_secret'];
  return (
    !placeholders.includes(CLOUDINARY_CLOUD_NAME) &&
    !placeholders.includes(CLOUDINARY_API_KEY) &&
    !placeholders.includes(CLOUDINARY_API_SECRET)
  );
};

export const configureCloudinary = () => {
  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
      debug: true,
      hide_sensitive: true,
    });
  }
};

const EXTENSION_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const uploadProfilePhoto = async (buffer, mimetype) => {
  if (isCloudinaryConfigured()) {
    configureCloudinary();
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'employee-directory/profiles',
          resource_type: 'image',
          transformation: [
            { width: 512, height: 512, crop: 'fill', gravity: 'face' },
            { quality: 'auto', fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error) return reject(error);
          return resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      );
      stream.end(buffer);
    });
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Cloudinary credentials must be configured in production.');
  }

  await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
  const ext = EXTENSION_BY_MIME[mimetype] || '.png';
  const filename = `profile-${crypto.randomUUID()}${ext}`;
  await fs.writeFile(path.join(LOCAL_UPLOADS_DIR, filename), buffer);

  return {
    url: `/uploads/${filename}`,
    publicId: `local:${filename}`,
  };
};

export const deleteProfilePhoto = async (publicId) => {
  if (!publicId) return;

  if (publicId.startsWith('local:')) {
    const filename = publicId.replace('local:', '');
    const filePath = path.join(LOCAL_UPLOADS_DIR, path.basename(filename));
    await fs.unlink(filePath).catch(() => {});
    return;
  }

  if (isCloudinaryConfigured()) {
    configureCloudinary();
    await cloudinary.uploader.destroy(publicId).catch(() => {});
  }
};

export default cloudinary;

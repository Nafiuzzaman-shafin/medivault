import { v2 as cloudinary } from 'cloudinary';

// Automatically reads process.env.CLOUDINARY_URL
cloudinary.config({ secure: true });

export function uploadImageBuffer(
  buffer: Buffer,
  folder: 'medivault/medicines' | 'medivault/prescriptions'
): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          return reject(error || new Error('Cloudinary upload failed.'));
        }
        resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });
}
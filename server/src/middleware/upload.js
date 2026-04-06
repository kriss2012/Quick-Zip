const multer = require('multer');
const multerS3 = require('multer-s3');
const { S3Client, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const path = require('path');

// Initialize S3 client
const s3 = new S3Client({
  region: process.env.AWS_REGION || 'ap-south-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * Multer-S3 upload middleware for product images
 * Uploads to: s3://AWS_S3_BUCKET/products/<timestamp>-<originalname>
 * Accessible at: https://<bucket>.s3.<region>.amazonaws.com/products/<filename>
 */
const upload = multer({
  storage: multerS3({
    s3,
    bucket: process.env.AWS_S3_BUCKET,
    metadata: (req, file, cb) => {
      cb(null, { fieldName: file.fieldname, uploadedBy: req.user?.id || 'anonymous' });
    },
    key: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      const baseName = path.basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9]/g, '-')
        .toLowerCase();
      const filename = `products/${Date.now()}-${baseName}${ext}`;
      cb(null, filename);
    },
    contentType: multerS3.AUTO_CONTENT_TYPE,
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WebP, and GIF images are allowed'), false);
    }
  },
});

/**
 * Delete an image from S3 by its full URL
 * @param {string} imageUrl - The full S3 URL of the image
 */
async function deleteFromS3(imageUrl) {
  if (!imageUrl || !imageUrl.includes('amazonaws.com')) return;

  try {
    // Extract the key from the URL
    const url = new URL(imageUrl);
    const key = url.pathname.slice(1); // Remove leading slash

    await s3.send(new DeleteObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET,
      Key: key,
    }));
    console.log(`🗑️  Deleted from S3: ${key}`);
  } catch (err) {
    console.error('Failed to delete from S3:', err.message);
  }
}

/**
 * Get the public URL for a given S3 key
 * @param {string} key - The S3 object key
 */
function getS3Url(key) {
  return `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

module.exports = { upload, deleteFromS3, getS3Url, s3 };

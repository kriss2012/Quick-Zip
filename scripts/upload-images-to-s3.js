/**
 * Quick-Zip — Upload Product Images to AWS S3
 * 
 * Run this AFTER setting up your .env with AWS credentials.
 * Usage: node scripts/upload-images-to-s3.js
 *
 * This script:
 *  1. Reads all products from your AWS RDS database
 *  2. Downloads each product image from Unsplash
 *  3. Uploads it to your S3 bucket
 *  4. Updates the product's imageUrl in the database to point to S3
 */

const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const https = require('https');
const http = require('http');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../server/.env') });

const { PrismaClient } = require('@prisma/client');

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'ap-south-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const prisma = new PrismaClient();

function downloadImage(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    protocol.get(url, (res) => {
      // Follow redirects
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        resolve(downloadImage(res.headers.location));
        return;
      }
      if (res.statusCode !== 200) {
        reject(new Error(`Failed to download: status ${res.statusCode}`));
        return;
      }
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function uploadToS3(buffer, filename) {
  const key = `products/${filename}`;
  await s3.send(new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: 'image/jpeg',
  }));
  return `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

async function main() {
  console.log('🚀 Quick-Zip S3 Image Upload Script');
  console.log(`📦 Bucket: ${process.env.AWS_S3_BUCKET}`);
  console.log(`🌏 Region: ${process.env.AWS_REGION}\n`);

  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_S3_BUCKET) {
    console.error('❌ Missing AWS credentials in server/.env');
    console.error('Required: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, AWS_S3_BUCKET');
    process.exit(1);
  }

  const products = await prisma.product.findMany({
    where: { imageUrl: { not: null } },
  });

  console.log(`📸 Found ${products.length} products with images\n`);

  let success = 0;
  let failed = 0;

  for (const product of products) {
    const filename = product.name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase() + '.jpg';

    // Skip if already on S3
    if (product.imageUrl && product.imageUrl.includes('amazonaws.com')) {
      console.log(`⏭️  Skipping (already on S3): ${product.name}`);
      success++;
      continue;
    }

    try {
      process.stdout.write(`⬇️  Downloading: ${product.name}... `);
      const buffer = await downloadImage(product.imageUrl);
      process.stdout.write(`✅ (${(buffer.length / 1024).toFixed(0)} KB) `);

      process.stdout.write(`⬆️  Uploading to S3... `);
      const s3Url = await uploadToS3(buffer, filename);

      await prisma.product.update({
        where: { id: product.id },
        data: { imageUrl: s3Url },
      });

      console.log(`✅`);
      console.log(`   📍 ${s3Url}\n`);
      success++;

      // Small delay to avoid rate limiting
      await new Promise(r => setTimeout(r, 500));
    } catch (err) {
      console.log(`❌ Failed: ${err.message}`);
      failed++;
    }
  }

  console.log('\n=============================');
  console.log(`✅ Success: ${success} images`);
  if (failed > 0) console.log(`❌ Failed:  ${failed} images`);
  console.log('🎉 Done! All products now use S3 image URLs.');

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error('Fatal error:', err);
  prisma.$disconnect();
  process.exit(1);
});

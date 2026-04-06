const { SecretsManagerClient, GetSecretValueCommand } = require("@aws-sdk/client-secrets-manager");
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const SECRET_ID = "arn:aws:secretsmanager:ap-southeast-2:306372151463:secret:rds!db-36377310-c575-43f4-96b2-27f596e6faa5-cQx5yn";
const REGION = "ap-southeast-2";

async function fetchSecret() {
  console.log("🚀 Starting AWS Secret retrieval for RDS...");
  
  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    console.error("❌ AWS Credentials missing in .env!");
    process.exit(1);
  }

  const client = new SecretsManagerClient({
    region: REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    }
  });

  try {
    const response = await client.send(
      new GetSecretValueCommand({ SecretId: SECRET_ID })
    );

    if (response.SecretString) {
      const secret = JSON.parse(response.SecretString);
      const password = secret.password;
      console.log("✅ Secret fetched successfully.");
      
      updateEnv(password);
    } else {
      console.error("❌ Secret string is empty.");
    }
  } catch (error) {
    console.error("❌ Error fetching secret:", error.message);
    process.exit(1);
  }
}

function updateEnv(password) {
  const envPath = path.join(__dirname, '../.env');
  let envContent = fs.readFileSync(envPath, 'utf8');

  // Regex to find the DATABASE_URL line
  const dbUrlPattern = /DATABASE_URL="sqlserver:\/\/admin:([^@]+)@([^;]+);database=([^;]+);trustServerCertificate=true"/;
  
  const host = "database-1.cfwkeyuoq8dz.ap-southeast-2.rds.amazonaws.com:1433";
  const dbName = "quickzip"; // Default DB name

  const newUrl = `DATABASE_URL="sqlserver://admin:${password}@${host};database=${dbName};trustServerCertificate=true"`;

  if (dbUrlPattern.test(envContent)) {
    envContent = envContent.replace(dbUrlPattern, newUrl);
  } else {
    // If not found (maybe placeholder is different), just append or search for the key
    envContent = envContent.replace(/DATABASE_URL=.*/, newUrl);
  }

  fs.writeFileSync(envPath, envContent);
  console.log("📝 .env file updated with secure credentials.");
  console.log("✅ Ready for Prisma migration.");
}

fetchSecret();

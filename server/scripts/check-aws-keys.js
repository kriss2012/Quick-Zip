const { STSClient, GetCallerIdentityCommand } = require("@aws-sdk/client-sts");
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function checkIdentity() {
  console.log("🔍 Checking AWS Credentials identity...");
  
  const client = new STSClient({
    region: "ap-south-1", // Using the one in .env
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    }
  });

  try {
    const data = await client.send(new GetCallerIdentityCommand({}));
    console.log("✅ Identity confirmed:", data.Arn);
    console.log("✅ Account ID:", data.Account);
  } catch (error) {
    console.error("❌ Invalid Credentials:", error.message);
  }
}

checkIdentity();

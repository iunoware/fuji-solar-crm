const fs = require('fs');
const crypto = require('crypto');
const http = require('http');
const path = require('path');

// 1. Manually parse .env to avoid external dependencies
const envPath = path.join(__dirname, '.env');
const env = {};
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  content.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      let value = match[2] ? match[2].trim() : '';
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.slice(1, -1);
      }
      env[match[1]] = value;
    }
  });
}

const APP_SECRET = env.META_APP_SECRET || '8b9052c4a578211c0cde1ce7cee8737c';
const PORT = 3000;
const WEBHOOK_PATH = '/api/webhooks/meta';

// 2. Define standard test payload (Facebook Messenger / Instagram DM format)
const testPayload = {
  object: 'page', // change to 'instagram' to test Instagram DM
  entry: [
    {
      id: 'PAGE_ID_12345',
      time: Date.now(),
      messaging: [
        {
          sender: { id: 'TEST_PSID_9999' },
          recipient: { id: 'PAGE_ID_12345' },
          timestamp: Date.now(),
          message: {
            mid: 'mid.12345abcdef',
            text: 'Name: John Doe\nMobile: 9876543210\nCity: Chennai'
          }
        }
      ]
    }
  ]
};

const payloadString = JSON.stringify(testPayload);

// 3. Generate correct Meta signature
const signature =
  'sha256=' +
  crypto
    .createHmac('sha256', APP_SECRET)
    .update(payloadString)
    .digest('hex');

console.log('--- TESTING WEBHOOK ROUTE LOCALLY ---');
console.log(`Payload: ${payloadString}`);
console.log(`App Secret used: ${APP_SECRET}`);
console.log(`Calculated Signature: ${signature}\n`);

// 4. Send the request
const reqOptions = {
  hostname: 'localhost',
  port: PORT,
  path: WEBHOOK_PATH,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-hub-signature-256': signature,
    'Content-Length': Buffer.byteLength(payloadString)
  }
};

const req = http.request(reqOptions, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log(`Response Status: ${res.statusCode} ${res.statusMessage}`);
    console.log(`Response Body: ${data}`);
    if (res.statusCode === 200) {
      console.log('✅ Webhook successfully processed!');
    } else {
      console.log('❌ Webhook processing failed. Check Next.js console logs.');
    }
  });
});

req.on('error', (e) => {
  console.error(`❌ Connection error: ${e.message}`);
});

req.write(payloadString);
req.end();

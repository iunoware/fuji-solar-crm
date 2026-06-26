const http = require('http');

const PORT = 3000;
const CONV_ID = 'd90c4fc5-0eae-4888-acde-289edae7b011'; // Converted conversation ID
const PATH = `/api/conversations/${CONV_ID}/convert-to-lead`;

const payload = JSON.stringify({
  name: 'Duplicate Test',
  phone: '9047812365',
  email: 'duplicate@example.com',
  cityId: 'e52b8cba-fbae-40a6-aeed-d7ccc2f310cc',
  assignedUserId: '8aa99afe-cfcb-4cd7-8490-19b6ae057694',
});

const reqOptions = {
  hostname: 'localhost',
  port: PORT,
  path: PATH,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
  },
};

console.log('Sending duplicate convert request...');

const req = http.request(reqOptions, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log(`Response Status: ${res.statusCode} ${res.statusMessage}`);
    console.log(`Response Body: ${data}`);
    
    if (res.statusCode === 400) {
      console.log('✅ Duplicate protection block correctly returned 400 Bad Request!');
      const parsed = JSON.parse(data);
      if (parsed.error && parsed.error.includes('already exists')) {
        console.log('✅ Error message successfully indicates customer already exists!');
      } else {
        console.error('❌ Error message was unexpected:', parsed);
      }
    } else {
      console.error(`❌ Expected status 400, got ${res.statusCode}`);
    }
  });
});

req.on('error', (e) => {
  console.error(`Connection error: ${e.message}`);
});

req.write(payload);
req.end();

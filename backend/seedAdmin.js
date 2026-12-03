const path = require('node:path');
const mongoose = require('mongoose');
const Admin = require('./models/Admin');

require('dotenv').config({ path: path.join(__dirname, '.env') });

async function seedAdmin() {
  const email = 'admin@unimanager.pk';
  const password = process.env.DEMO_ADMIN_PASSWORD;
  if (!password || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('Set DEMO_ADMIN_PASSWORD to a password of up to 72 bytes.');
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    await Admin.init();
    if (!await Admin.exists({ email })) {
      try {
        await Admin.create({ name: 'UniManager Admin', email, password });
      } catch (error) {
        if (error.code !== 11000) throw error;
      }
    }
    console.log(`Demo admin is present: ${email}`);
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin().catch(error => {
  console.error('Admin seed failed:', error.message);
  process.exitCode = 1;
});

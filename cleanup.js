const { MongoClient } = require('mongodb');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const MONGO_DB_NAME = process.env.MONGO_DB_NAME || 'rfpagent';

(async () => {
  const client = new MongoClient(MONGO_URI);
  try {
    await client.connect();
    const db = client.db(MONGO_DB_NAME);
    const result = await db.collection('rfps').updateMany(
      { status: 'processing' },
      { $set: { status: 'error', updated_at: new Date() } }
    );
    console.log(`Updated ${result.modifiedCount} RFPs from 'processing' to 'error'`);
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await client.close();
  }
})();

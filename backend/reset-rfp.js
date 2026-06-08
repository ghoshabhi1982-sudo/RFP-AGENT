const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { MongoClient } = require('mongodb');

(async () => {
  const client = new MongoClient(process.env.MONGO_URI || 'mongodb://localhost:27017');
  try {
    await client.connect();
    const db = client.db(process.env.MONGO_DB_NAME || 'rfpagent');
    
    // Get the count first
    const count = await db.collection('rfps').countDocuments({ status: 'processing' });
    console.log(`Found ${count} RFPs with status 'processing'`);
    
    // Update them to error status
    const result = await db.collection('rfps').updateMany(
      { status: 'processing' },
      { $set: { status: 'error', updated_at: new Date() } }
    );
    console.log(`Updated ${result.modifiedCount} RFPs from 'processing' to 'error'`);
    
    // Show all RFPs now
    const rfps = await db.collection('rfps').find().toArray();
    console.log(`\nTotal RFPs in database: ${rfps.length}`);
    rfps.forEach(rfp => {
      console.log(`  - ${rfp.filename || 'unknown'}: ${rfp.status}`);
    });
    
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await client.close();
  }
})();

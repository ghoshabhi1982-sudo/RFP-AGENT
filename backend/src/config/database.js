const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const MONGO_DB_NAME = process.env.MONGO_DB_NAME || 'rfpagent';

let db = null;
const client = new MongoClient(MONGO_URI);

const initDb = async () => {
  await client.connect();
  db = client.db(MONGO_DB_NAME);

  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('rfps').createIndex({ user_id: 1 });
  await db.collection('proposals').createIndex({ user_id: 1 });
  await db.collection('audit_logs').createIndex({ user_id: 1 });

  const existingGuest = await db.collection('users').findOne({ $or: [{ id: 'guest' }, { email: 'guest@local' }] });
  if (!existingGuest) {
    const hash = await bcrypt.hash('guest', 12);
    await db.collection('users').insertOne({
      id: 'guest',
      email: 'guest@local',
      password_hash: hash,
      name: 'Guest User',
      role: 'user',
      created_at: new Date(),
      updated_at: new Date(),
    });
  }

  console.log('MongoDB initialized');
};

const getDb = () => {
  if (!db) throw new Error('Database not initialized');
  return db;
};

module.exports = { initDb, getDb, uuidv4 };

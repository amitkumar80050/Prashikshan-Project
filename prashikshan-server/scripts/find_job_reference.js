const connectDB = require('../src/config/db');
const mongoose = require('mongoose');

async function searchId() {
  await connectDB();
  const targetId = '6a8d46075a288468fdab7d99';
  const collections = await mongoose.connection.db.collections();
  
  for (const col of collections) {
    try {
      const doc = await col.findOne({
        $or: [
          { _id: new mongoose.Types.ObjectId(targetId) },
          { jobId: new mongoose.Types.ObjectId(targetId) },
          { targetId: new mongoose.Types.ObjectId(targetId) },
          { 'data.jobId': targetId },
          { 'metadata.jobId': targetId },
          { path: { $regex: targetId } },
          { url: { $regex: targetId } },
          { link: { $regex: targetId } }
        ]
      });
      if (doc) {
        console.log('FOUND IN COLLECTION:', col.collectionName, JSON.stringify(doc).substring(0, 300));
      }
    } catch (err) {
      // ignore
    }
  }
  console.log('Search completed.');
  process.exit(0);
}

searchId().catch(console.error);

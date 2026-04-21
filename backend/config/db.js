const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri === 'your_mongodb_uri') {
    console.warn('⚠️  No MONGODB_URI set — running without database (history/auth disabled)');
    return;
  }
  try {
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`⚠️  MongoDB unavailable: ${error.message}`);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('🔄 Attempting to start in-memory MongoDB fallback...');
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create();
        const memoryUri = mongoServer.getUri();
        
        const memoryConn = await mongoose.connect(memoryUri);
        console.log(`✅ In-Memory MongoDB Connected: ${memoryConn.connection.host}`);
        console.log(`⚠️  WARNING: Data will be lost when server restarts (In-Memory Database).`);
        return;
      } catch (memError) {
        console.error('❌ Failed to start in-memory database:', memError.message);
      }
    }

    console.warn('   Server will run without database — recommendations still work!');
    console.warn('   To enable history/auth: install MongoDB or use MongoDB Atlas (free).');
  }
};

module.exports = connectDB;

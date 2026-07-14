const { MongoClient } = require('mongodb');

(async () => {
  const uri = 'mongodb+srv://vsd:12345kh@vsdcluster.8ncoif0.mongodb.net/?appName=VSDCluster';
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
    socketTimeoutMS: 45000,
    family: 4,
    tls: true,
    tlsInsecure: true,
    retryWrites: false
  });

  try {
    await client.connect();
    console.log('connected');
    const db = client.db('admin');
    const res = await db.command({ ping: 1 });
    console.log(res);
  } catch (e) {
    console.error(e.name, e.message);
    console.error(e);
  } finally {
    await client.close();
  }
})();

const mongoose = require('mongoose');

(async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/notesapp');
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });
    const files = await bucket.find().toArray();
    console.log('FILES', files.map(f => ({ filename: f.filename, contentType: f.contentType, id: f._id.toString() })));
    const notes = await mongoose.connection.db.collection('notes').find().toArray();
    console.log('NOTES', notes.map(n => ({ id: n._id.toString(), title: n.title, fileUrl: n.fileUrl, subject: n.subject, topic: n.topic })));
    await mongoose.disconnect();
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();

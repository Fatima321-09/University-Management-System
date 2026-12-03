const app = require('./app');
const connectToDatabase = require('./db');

const PORT = process.env.PORT || 5000;

connectToDatabase()
  .then(() => {
    console.log('MongoDB connected successfully');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exitCode = 1;
  });

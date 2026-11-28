/**
 * Entry point: load .env lalu jalankan server.
 */
require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API berjalan di http://localhost:${PORT}`);
});

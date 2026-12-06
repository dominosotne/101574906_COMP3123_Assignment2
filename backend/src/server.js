const app = require('./app');
const {connect} = require('./config');
const log = require('./utils/logger');
const port = Number(process.env.PORT || 5000);
app.listen(port, () => log('server_started', {port}));
// Retry the first database connection so the API survives MongoDB starting slowly (e.g. in Docker).
(async function connectWithRetry(attempt = 1) {
  try { await connect(); log('database_connected'); }
  catch { log('database_connection_failed', {attempt}); setTimeout(() => connectWithRetry(attempt + 1), Math.min(attempt * 2000, 10000)); }
})();

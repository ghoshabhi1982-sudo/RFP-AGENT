const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const { initDb } = require('./config/database');

const authRoutes = require('./routes/auth');
const rfpRoutes = require('./routes/rfp');
const proposalRoutes = require('./routes/proposals');
const agentRoutes = require('./routes/agents');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/rfp', rfpRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/agents', agentRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'rfp-backend' }));

// WebSocket — poll agent status and emit updates
io.on('connection', (socket) => {
  socket.on('subscribe_job', ({ job_id, rfp_id }) => {
    const interval = setInterval(async () => {
      try {
        const axios = require('axios');
        const res = await axios.get(`${process.env.AGENTS_SERVICE_URL}/jobs/${job_id}`);
        socket.emit('job_update', { job_id, rfp_id, ...res.data });
        if (['complete', 'error'].includes(res.data.status)) clearInterval(interval);
      } catch {
        clearInterval(interval);
      }
    }, 3000);

    socket.on('disconnect', () => clearInterval(interval));
  });
});

const PORT = process.env.PORT || 4000;

initDb()
  .then(() => {
    server.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('DB init failed:', err.message);
    server.listen(PORT, () => console.log(`Backend running on port ${PORT} (no DB)`));
  });

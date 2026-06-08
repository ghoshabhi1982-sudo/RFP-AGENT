const router = require('express').Router();
const axios = require('axios');
const { getDb, uuidv4 } = require('../config/database');
const { authenticate } = require('../middleware/auth');

router.post('/chat', authenticate, async (req, res) => {
  const { rfp_id, question } = req.body;
  if (!rfp_id || !question) return res.status(400).json({ error: 'rfp_id and question required' });

  try {
    const db = getDb();
    const rfp = await db.collection('rfps').findOne({ id: rfp_id, user_id: req.user.id });
    if (!rfp) return res.status(404).json({ error: 'RFP not found' });

    const agentRes = await axios.post(`${process.env.AGENTS_SERVICE_URL}/chat`, {
      rfp_id,
      rfp_text: rfp.rfp_text || '',
      question,
    }, { timeout: 60000 });

    await db.collection('audit_logs').insertOne({
      id: uuidv4(),
      user_id: req.user.id,
      action: 'chat_query',
      entity_type: 'rfp',
      entity_id: rfp_id,
      details: { question },
      created_at: new Date(),
    });

    res.json(agentRes.data);
  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({ error: 'Chat failed', details: err.message });
  }
});

router.get('/stats', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const [rfpCount, proposalCount, approvedCount, recentRfps] = await Promise.all([
      db.collection('rfps').countDocuments({ user_id: req.user.id }),
      db.collection('proposals').countDocuments({ user_id: req.user.id }),
      db.collection('proposals').countDocuments({ user_id: req.user.id, approval_status: 'approved' }),
      db.collection('rfps')
        .find({ user_id: req.user.id })
        .project({ id: 1, original_name: 1, status: 1, created_at: 1 })
        .sort({ created_at: -1 })
        .limit(5)
        .toArray(),
    ]);

    res.json({
      total_rfps: rfpCount,
      total_proposals: proposalCount,
      approved_proposals: approvedCount,
      recent_rfps: recentRfps,
    });
  } catch (err) {
    console.error('Fetch stats error:', err.message);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

module.exports = router;

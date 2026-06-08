const router = require('express').Router();
const axios = require('axios');
const { getDb, uuidv4 } = require('../config/database');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const proposals = await db.collection('proposals').aggregate([
      { $match: { user_id: req.user.id } },
      { $sort: { created_at: -1 } },
      {
        $lookup: {
          from: 'rfps',
          localField: 'rfp_id',
          foreignField: 'id',
          as: 'rfp',
        },
      },
      {
        $addFields: {
          rfp_name: { $arrayElemAt: ['$rfp.original_name', 0] },
        },
      },
      { $project: { rfp: 0 } },
    ]).toArray();
    res.json(proposals);
  } catch (err) {
    console.error('Fetch proposals error:', err.message);
    res.status(500).json({ error: 'Failed to fetch proposals' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const proposal = await db.collection('proposals').aggregate([
      { $match: { id: req.params.id, user_id: req.user.id } },
      {
        $lookup: {
          from: 'rfps',
          localField: 'rfp_id',
          foreignField: 'id',
          as: 'rfp',
        },
      },
      { $unwind: { path: '$rfp', preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          rfp_name: '$rfp.original_name',
          rfp_text: '$rfp.rfp_text',
        },
      },
      { $project: { rfp: 0 } },
    ]).toArray();
    if (!proposal[0]) return res.status(404).json({ error: 'Proposal not found' });
    res.json(proposal[0]);
  } catch (err) {
    console.error('Fetch proposal error:', err.message);
    res.status(500).json({ error: 'Failed to fetch proposal' });
  }
});

router.get('/rfp/:rfpId', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const proposal = await db.collection('proposals').findOne({ rfp_id: req.params.rfpId, user_id: req.user.id });
    if (!proposal) return res.status(404).json({ error: 'Proposal not found' });
    res.json(proposal);
  } catch (err) {
    console.error('Fetch proposal by rfp error:', err.message);
    res.status(500).json({ error: 'Failed to fetch proposal' });
  }
});

// Lazy-generates tshirt_estimates on first call if missing from the saved proposal
router.get('/rfp/:rfpId/estimation', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const proposal = await db.collection('proposals').findOne({
      rfp_id: req.params.rfpId,
      user_id: req.user.id,
    });

    if (!proposal) return res.status(404).json({ error: 'Proposal not found for this RFP' });

    if (proposal.tshirt_estimates && proposal.tshirt_estimates.length > 0) {
      return res.json({ tshirt_estimates: proposal.tshirt_estimates });
    }

    // Not yet saved — fetch from agents service and persist
    const agentRes = await axios.get(`${process.env.AGENTS_SERVICE_URL}/estimation`, { timeout: 15000 });
    const estimates = agentRes.data.tshirt_estimates || [];

    await db.collection('proposals').updateOne(
      { rfp_id: req.params.rfpId, user_id: req.user.id },
      { $set: { tshirt_estimates: estimates, updated_at: new Date() } }
    );

    res.json({ tshirt_estimates: estimates });
  } catch (err) {
    console.error('Estimation fetch error:', err.message);
    res.status(500).json({ error: 'Failed to fetch estimation data', details: err.message });
  }
});

router.patch('/:id', authenticate, async (req, res) => {
  const allowed = ['proposal_draft', 'executive_summary', 'solution_approach', 'status'];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
  if (!Object.keys(updates).length) return res.status(400).json({ error: 'No valid fields to update' });

  try {
    const db = getDb();
    const result = await db.collection('proposals').findOneAndUpdate(
      { id: req.params.id, user_id: req.user.id },
      { $set: { ...updates, updated_at: new Date() } },
      { returnDocument: 'after' }
    );
    if (!result.value) return res.status(404).json({ error: 'Proposal not found' });
    res.json(result.value);
  } catch (err) {
    console.error('Update proposal error:', err.message);
    res.status(500).json({ error: 'Update failed' });
  }
});

router.post('/:id/approve', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const result = await db.collection('proposals').findOneAndUpdate(
      { id: req.params.id, user_id: req.user.id },
      {
        $set: {
          approval_status: 'approved',
          approved_by: req.user.id,
          approved_at: new Date(),
          status: 'approved',
          updated_at: new Date(),
        },
      },
      { returnDocument: 'after' }
    );
    if (!result.value) return res.status(404).json({ error: 'Proposal not found' });

    await db.collection('audit_logs').insertOne({
      id: uuidv4(),
      user_id: req.user.id,
      action: 'proposal_approved',
      entity_type: 'proposal',
      entity_id: req.params.id,
      details: {},
      created_at: new Date(),
    });

    res.json(result.value);
  } catch (err) {
    console.error('Approve proposal error:', err.message);
    res.status(500).json({ error: 'Approval failed' });
  }
});

router.post('/:id/reject', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const result = await db.collection('proposals').findOneAndUpdate(
      { id: req.params.id, user_id: req.user.id },
      { $set: { approval_status: 'rejected', status: 'rejected', updated_at: new Date() } },
      { returnDocument: 'after' }
    );
    if (!result.value) return res.status(404).json({ error: 'Proposal not found' });
    res.json(result.value);
  } catch (err) {
    console.error('Reject proposal error:', err.message);
    res.status(500).json({ error: 'Rejection failed' });
  }
});

module.exports = router;

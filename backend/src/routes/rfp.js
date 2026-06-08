const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const { getDb, uuidv4 } = require('../config/database');
const { authenticate } = require('../middleware/auth');

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE_MB || '50') * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.docx', '.doc', '.txt'];
    if (allowed.includes(path.extname(file.originalname).toLowerCase())) cb(null, true);
    else cb(new Error('Only PDF, DOCX, DOC, TXT files allowed'));
  },
});

router.post('/upload', authenticate, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  try {
    const db = getDb();
    const rfp = {
      id: uuidv4(),
      user_id: req.user.id,
      filename: req.file.filename,
      original_name: req.file.originalname,
      file_path: req.file.path,
      status: 'processing',
      created_at: new Date(),
      updated_at: new Date(),
    };
    await db.collection('rfps').insertOne(rfp);

    const form = new FormData();
    form.append('file', fs.createReadStream(req.file.path), req.file.originalname);

    const agentRes = await axios.post(`${process.env.AGENTS_SERVICE_URL}/upload`, form, {
      headers: form.getHeaders(),
      timeout: 30000,
    });

    await db.collection('rfps').updateOne(
      { id: rfp.id },
      { $set: { job_id: agentRes.data.job_id, status: 'processing', updated_at: new Date() } }
    );

    res.json({ rfp_id: rfp.id, job_id: agentRes.data.job_id, status: 'processing' });
  } catch (err) {
    console.error('Upload error:', err.message);
    res.status(500).json({ error: 'Upload failed', details: err.message });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const result = await db.collection('rfps').aggregate([
      { $match: { user_id: req.user.id } },
      { $sort: { created_at: -1 } },
      {
        $lookup: {
          from: 'proposals',
          localField: 'id',
          foreignField: 'rfp_id',
          as: 'proposal',
        },
      },
      {
        $addFields: {
          proposal_status: { $arrayElemAt: ['$proposal.status', 0] },
          confidence_score: { $arrayElemAt: ['$proposal.confidence_score', 0] },
        },
      },
      { $project: { proposal: 0 } },
    ]).toArray();
    res.json(result);
  } catch (err) {
    console.error('Fetch RFPs error:', err.message);
    res.status(500).json({ error: 'Failed to fetch RFPs' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const rfp = await db.collection('rfps').findOne({ id: req.params.id, user_id: req.user.id });
    if (!rfp) return res.status(404).json({ error: 'RFP not found' });
    res.json(rfp);
  } catch (err) {
    console.error('Fetch RFP error:', err.message);
    res.status(500).json({ error: 'Failed to fetch RFP' });
  }
});

router.get('/:id/status', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const rfp = await db.collection('rfps').findOne({ id: req.params.id, user_id: req.user.id });
    if (!rfp) return res.status(404).json({ error: 'RFP not found' });

    if (!rfp.job_id) return res.json({ status: rfp.status });

    const jobRes = await axios.get(`${process.env.AGENTS_SERVICE_URL}/jobs/${rfp.job_id}`);
    const job = jobRes.data;

    if (job.status === 'complete' && job.result) {
      await saveProposal(rfp.id, req.user.id, job.result);
      await db.collection('rfps').updateOne(
        { id: rfp.id },
        { $set: { status: 'complete', updated_at: new Date() } }
      );
    }

    res.json({ status: job.status, rfp_id: rfp.id, job_id: rfp.job_id, result: job.result });
  } catch (err) {
    console.error('Status check error:', err.message);
    res.status(500).json({ error: 'Status check failed' });
  }
});

async function saveProposal(rfpId, userId, result) {
  const db = getDb();
  const proposals = db.collection('proposals');
  const existing = await proposals.findOne({ rfp_id: rfpId });
  const doc = {
    rfp_id: rfpId,
    user_id: userId,
    plan: result.plan,
    plan_steps: result.plan_steps || [],
    functional_requirements: result.functional_requirements || [],
    technical_requirements: result.technical_requirements || [],
    commercial_requirements: result.commercial_requirements || [],
    compliance_score: result.compliance_score,
    compliance_checklist: result.compliance_checklist || [],
    solution_approach: result.solution_approach,
    architecture: result.architecture,
    methodology: result.methodology,
    differentiators: result.differentiators || [],
    total_price: result.total_price,
    cost_breakdown: result.cost_breakdown || {},
    effort_estimate: result.effort_estimate || {},
    proposal_draft: result.proposal_draft,
    executive_summary: result.executive_summary,
    final_proposal: result.final_proposal,
    confidence_score: result.confidence_score,
    review_findings: result.review_findings || [],
    qa_passed: result.qa_passed,
    tshirt_estimates: result.tshirt_estimates || [],
    status: 'draft',
    updated_at: new Date(),
  };

  if (existing) {
    await proposals.updateOne({ rfp_id: rfpId }, { $set: doc });
  } else {
    await proposals.insertOne({ id: uuidv4(), created_at: new Date(), ...doc });
  }
}

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const db = getDb();
    const result = await db.collection('rfps').findOneAndDelete({ id: req.params.id, user_id: req.user.id }, { projection: { filename: 1 } });
    if (!result.value) return res.status(404).json({ error: 'RFP not found' });
    const filePath = path.join(UPLOAD_DIR, result.value.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.json({ message: 'RFP deleted' });
  } catch (err) {
    console.error('Delete failed:', err.message);
    res.status(500).json({ error: 'Delete failed' });
  }
});

module.exports = router;

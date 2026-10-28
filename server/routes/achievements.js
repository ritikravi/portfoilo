const express = require('express');
const router = express.Router();
const { Competition, Certification, Workshop } = require('../models/Achievement');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/certificates/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// ========== COMPETITIONS ==========

// Get all competitions (public)
router.get('/competitions', async (req, res) => {
  try {
    const competitions = await Competition.find().sort({ date: -1 });
    res.json(competitions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add competition (protected)
router.post('/competitions', auth, async (req, res) => {
  try {
    const competition = new Competition(req.body);
    await competition.save();
    res.status(201).json(competition);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update competition (protected)
router.put('/competitions/:id', auth, async (req, res) => {
  try {
    const competition = await Competition.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!competition) {
      return res.status(404).json({ error: 'Competition not found' });
    }
    res.json(competition);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete competition (protected)
router.delete('/competitions/:id', auth, async (req, res) => {
  try {
    const competition = await Competition.findByIdAndDelete(req.params.id);
    if (!competition) {
      return res.status(404).json({ error: 'Competition not found' });
    }
    res.json({ message: 'Competition deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== CERTIFICATIONS ==========

// Get all certifications (public)
router.get('/certifications', async (req, res) => {
  try {
    const certifications = await Certification.find().sort({ date: -1 });
    res.json(certifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add certification (protected)
router.post('/certifications', auth, async (req, res) => {
  try {
    const certification = new Certification(req.body);
    await certification.save();
    res.status(201).json(certification);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update certification (protected)
router.put('/certifications/:id', auth, async (req, res) => {
  try {
    const certification = await Certification.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!certification) {
      return res.status(404).json({ error: 'Certification not found' });
    }
    res.json(certification);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete certification (protected)
router.delete('/certifications/:id', auth, async (req, res) => {
  try {
    const certification = await Certification.findByIdAndDelete(req.params.id);
    if (!certification) {
      return res.status(404).json({ error: 'Certification not found' });
    }
    res.json({ message: 'Certification deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== WORKSHOPS ==========

// Get all workshops (public)
router.get('/workshops', async (req, res) => {
  try {
    const workshops = await Workshop.find().sort({ date: -1 });
    res.json(workshops);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add workshop (protected)
router.post('/workshops', auth, async (req, res) => {
  try {
    const workshop = new Workshop(req.body);
    await workshop.save();
    res.status(201).json(workshop);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update workshop (protected)
router.put('/workshops/:id', auth, async (req, res) => {
  try {
    const workshop = await Workshop.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!workshop) {
      return res.status(404).json({ error: 'Workshop not found' });
    }
    res.json(workshop);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete workshop (protected)
router.delete('/workshops/:id', auth, async (req, res) => {
  try {
    const workshop = await Workshop.findByIdAndDelete(req.params.id);
    if (!workshop) {
      return res.status(404).json({ error: 'Workshop not found' });
    }
    res.json({ message: 'Workshop deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== FILE UPLOAD ==========

// Upload certificate/file (protected)
router.post('/upload', auth, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  
  const fileUrl = `/uploads/certificates/${req.file.filename}`;
  res.json({ url: fileUrl, filename: req.file.filename });
});

// ========== STATISTICS ==========

// Get achievement statistics (public)
router.get('/stats', async (req, res) => {
  try {
    const [
      totalCompetitions,
      totalCertifications,
      totalWorkshops,
      totalWins,
      totalFinalist
    ] = await Promise.all([
      Competition.countDocuments(),
      Certification.countDocuments(),
      Workshop.countDocuments(),
      Competition.countDocuments({ result: 'winner' }),
      Competition.countDocuments({ result: 'finalist' }),
    ]);

    res.json({
      totalCompetitions,
      totalCertifications,
      totalWorkshops,
      totalWins,
      totalFinalist,
      totalProjects: 7, // Hardcoded for now
      totalTechnologies: 25, // Hardcoded for now
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

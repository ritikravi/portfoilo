const mongoose = require('mongoose');

const competitionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  organizer: { type: String, required: true },
  date: { type: Date, required: true },
  project: { type: String, required: true },
  result: { 
    type: String, 
    enum: ['winner', 'finalist', 'participant'], 
    required: true 
  },
  certificateUrl: String,
  githubUrl: String,
  description: String,
  technologies: [String],
  teamSize: Number,
}, { timestamps: true });

const certificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  issuer: { type: String, required: true },
  date: { type: Date, required: true },
  category: { 
    type: String, 
    enum: ['technical', 'leadership', 'workshop'], 
    required: true 
  },
  skills: String, // comma-separated
  certificateUrl: String,
  verifyUrl: String,
  thumbnailUrl: String,
  description: String,
}, { timestamps: true });

const workshopSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  venue: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['organizer', 'speaker', 'participant'], 
    required: true 
  },
  attendees: Number,
  topics: String, // comma-separated
  description: String,
  certificateUrl: String,
}, { timestamps: true });

const Competition = mongoose.model('Competition', competitionSchema);
const Certification = mongoose.model('Certification', certificationSchema);
const Workshop = mongoose.model('Workshop', workshopSchema);

module.exports = { Competition, Certification, Workshop };

const mongoose = require('mongoose')

const moodJournalSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mood: { type: String, required: true }, // e.g., Happy, Sad, Anxious
  notes: { type: String },
  date: { type: Date, default: Date.now }
})

module.exports = mongoose.model('MoodJournal', moodJournalSchema)

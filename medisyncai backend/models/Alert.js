const mongoose = require('mongoose')

const alertSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  alertType: { type: String, required: true }, // e.g., High BP, Low HR
  message: { type: String, required: true },
  severity: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  status: { type: String, enum: ['unread', 'read'], default: 'unread' },
  timestamp: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Alert', alertSchema)

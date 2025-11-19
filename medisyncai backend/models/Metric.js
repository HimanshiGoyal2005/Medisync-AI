const mongoose = require('mongoose')

const metricSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  metricType: { type: String, required: true }, // e.g., Blood Sugar, Heart Rate Avg
  value: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Metric', metricSchema)

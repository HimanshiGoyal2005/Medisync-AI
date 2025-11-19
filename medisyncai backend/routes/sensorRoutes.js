const express = require('express')
const Vital = require('../models/Vital')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')

// GET latest vital data
router.get('/latest', async (req, res) => {
  try {
    const latest = await Vital.findOne()
      .sort({ timestamp: -1 })
      .populate('patient', 'name email') // Populate patient details
    res.json(latest)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET all vital data
router.get('/', async (req, res) => {
  try {
    const allData = await Vital.find()
      .sort({ timestamp: -1 })
      .populate('patient', 'name email')
    res.json(allData)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET vitals for a specific patient
router.get('/patient/:patientId', async (req, res) => {
  try {
    const vitals = await Vital.find({ patient: req.params.patientId })
      .sort({ timestamp: -1 })
      .limit(20)
    res.json(vitals)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get history (last 20 records)
router.get('/history', async (req, res) => {
  try {
    const history = await Vital.find()
      .sort({ timestamp: -1 })
      .limit(20)
      .populate('patient', 'name email')
    res.json(history)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})
// Get latest vitals of a patient
router.get('/latest/:patientId', async (req, res) => {
  try {
    const latest = await Sensor.findOne({ patient: req.params.patientId }).sort(
      { timestamp: -1 }
    )
    res.json(latest)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get alerts for a specific patient
router.get(
  '/alerts/:patientId',
  authMiddleware(['doctor', 'patient']),
  async (req, res) => {
    try {
      const { patientId } = req.params

      // If the logged-in user is a patient, make sure they can only access their own alerts
      if (req.user.role === 'patient' && req.user.id !== patientId) {
        return res.status(403).json({ msg: 'Access denied' })
      }

      const alerts = await Alert.find({ patient: patientId }).sort({
        createdAt: -1
      })
      res.json(alerts)
    } catch (error) {
      res.status(500).json({ msg: error.message })
    }
  }
)

module.exports = router

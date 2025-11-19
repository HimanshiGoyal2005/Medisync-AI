const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')
const Vital = require('../models/Vital')
const MoodJournal = require('../models/MoodJournal')
const Metric = require('../models/Metric')
const Alert = require('../models/Alert')
const { generateResponse } = require('../services/geminiService')

// Protected: only patients can add their own data
// POST - Create mood entry
router.post('/mood', authMiddleware(['patient']), async (req, res) => {
  try {
    console.log('📝 POST /mood received')
    console.log('User ID:', req.user.id)
    console.log('Request body:', req.body)

    const mood = await MoodJournal.create({
      ...req.body,
      patient: req.user.id
    })

    console.log('✅ Mood saved:', mood)
    res.status(201).json(mood)
  } catch (error) {
    console.error('❌ Error saving mood:', error)
    res.status(500).json({ msg: error.message })
  }
})

// GET - Fetch all moods for logged-in patient
router.get('/mood', authMiddleware(['patient']), async (req, res) => {
  try {
    console.log('📖 GET /mood received')
    console.log('User ID:', req.user.id)

    const moods = await MoodJournal.find({ patient: req.user.id }).sort({
      date: -1
    })

    console.log('✅ Moods found:', moods.length)
    res.json(moods)
  } catch (error) {
    console.error('❌ Error fetching moods:', error)
    res.status(500).json({ msg: error.message })
  }
})

router.post('/metric', authMiddleware(['patient']), async (req, res) => {
  try {
    const metric = await Metric.create({ ...req.body, patient: req.user.id })
    res.json(metric)
  } catch (error) {
    res.status(500).json({ msg: error.message })
  }
})

router.post('/vitals', authMiddleware(['patient']), async (req, res) => {
  try {
    const io = req.app.get('io')
    const vital = await Vital.create({ ...req.body, patient: req.user.id })

    // Emit to connected clients
    io.emit('new_vital', { patientId: req.user.id, ...vital._doc })

    res.json(vital)
  } catch (error) {
    res.status(500).json({ msg: error.message })
  }
})
router.post('/alert', authMiddleware(['doctor']), async (req, res) => {
  try {
    const io = req.app.get('io')
    const alert = await Alert.create(req.body)

    io.emit('new_alert', { patientId: req.body.patient, ...alert._doc })

    res.json(alert)
  } catch (error) {
    res.status(500).json({ msg: error.message })
  }
})
module.exports = router

/

router.get('/metric', authMiddleware(['patient']), async (req, res) => {
  try {
    const metrics = await Metric.find({ patient: req.user.id }).sort({
      createdAt: -1
    })
    res.json(metrics)
  } catch (error) {
    res.status(500).json({ msg: error.message })
  }
})
router.post('/assistant', async (req, res) => {
  const { message, targetLang } = req.body
  try {
    const reply = await generateResponse(
      message,
      targetLang,
      process.env.GEMINI_API_KEY
    )
    res.json({ reply })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

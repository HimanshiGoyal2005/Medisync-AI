const express = require('express')
const Device = require('../models/Device')
const router = express.Router()

// Map a device to a patient
router.post('/map', async (req, res) => {
  try {
    const { uid, patientId } = req.body
    const device = await Device.create({ uid, patient: patientId })
    res.json(device)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router

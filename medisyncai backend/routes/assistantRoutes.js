const express = require('express')
const { generateResponse } = require('../services/geminiService')

const router = express.Router()

router.post('/', async (req, res) => {
  const { message, targetLang } = req.body

  if (!message) {
    return res.status(400).json({ error: 'Message is required' })
  }

  try {
    const reply = await generateResponse(message, targetLang || 'en')
    res.json({ reply: `You said: ${req.body.message}` }) // ✅ Always return JSON
  } catch (err) {
    console.error('Gemini API Error:', err)
    res.status(500).json({ error: 'Internal Server Error' })
  }
})

module.exports = router

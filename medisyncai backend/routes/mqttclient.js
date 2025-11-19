const mqtt = require('mqtt')
const Vital = require('../models/Vital')
const mongoose = require('mongoose')

// 🔗 Map ESP32 UIDs to Patient IDs (replace with actual ObjectIds from MongoDB)
const devicePatientMap = {
  ESP32_HEALTH_MONITOR: '68de394abd3c93eb28b798b7',
  ESP32_DEVICE_001: '68de38f6bd3c93eb28b798b3'
  // ➕ Add more device → patient mappings here
}

// 🌐 Connect to HiveMQ (public broker)
const client = mqtt.connect('mqtt://broker.hivemq.com:1883', {
  clientId: `medisyncai_${Math.random().toString(16).slice(2, 8)}`,
  clean: true,
  reconnectPeriod: 1000,
  connectTimeout: 30 * 1000
})

let io = null // Will be injected from server.js

client.on('connect', () => {
  console.log('✅ Connected to HiveMQ broker')

  client.subscribe('medisyncai/esp32/sensors', { qos: 1 }, err => {
    if (!err) {
      console.log('📩 Subscribed to medisyncai/esp32/sensors')
    } else {
      console.error('⚠️ Subscription error:', err.message)
    }
  })
})

client.on('error', err => {
  console.error('🔴 MQTT connection error:', err.message)
})

client.on('reconnect', () => {
  console.log('🔄 Reconnecting to MQTT broker...')
})

client.on('offline', () => {
  console.log('📴 MQTT client is offline')
})

client.on('message', async (topic, message) => {
  console.log(`📥 From ESP32 [${topic}]: ${message.toString()}`)

  try {
    const data = JSON.parse(message.toString())

    // Validate required fields
    if (!data.uid) {
      console.error('❌ Missing UID in message')
      return
    }

    // 🔎 Identify patient using UID → patient mapping
    const patientId = devicePatientMap[data.uid]

    if (!patientId) {
      console.error(`❌ No patient mapped for device UID: ${data.uid}`)
      return
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      console.error(`❌ Invalid patient ID format: ${patientId}`)
      return
    }

    // 📝 Validate & save data
    const newVital = new Vital({
      patient: patientId,
      heartbeat: data.heartbeat !== undefined ? data.heartbeat : null,
      temperature: data.temperature !== undefined ? data.temperature : null,
      gsr: data.gsr !== undefined ? data.gsr : null,
      timestamp: new Date()
    })

    await newVital.save()
    console.log('💾 Vital data saved:', {
      id: newVital._id,
      patient: patientId,
      heartbeat: newVital.heartbeat,
      temperature: newVital.temperature
    })

    // 📡 Emit new data to frontend via WebSocket
    if (io) {
      io.emit('newVitalData', {
        patient: patientId,
        heartbeat: newVital.heartbeat,
        temperature: newVital.temperature,
        gsr: newVital.gsr,
        timestamp: newVital.timestamp
      })
      console.log('📤 Data emitted to frontend')
    } else {
      console.warn('⚠️ Socket.IO not initialized, data not emitted')
    }
  } catch (err) {
    if (err instanceof SyntaxError) {
      console.error('❌ Invalid JSON format:', message.toString())
    } else if (err.name === 'ValidationError') {
      console.error('❌ Mongoose validation error:', err.message)
    } else {
      console.error('❌ Error processing message:', err.message)
    }
  }
})

// Function to attach Socket.IO from server.js
const setIO = socketIO => {
  if (!socketIO) {
    console.error('❌ Cannot set null/undefined Socket.IO instance')
    return
  }
  io = socketIO
  console.log('✅ Socket.IO attached to MQTT client')
}

// Graceful shutdown
const shutdown = () => {
  console.log('🛑 Closing MQTT connection...')
  client.end(false, () => {
    console.log('✅ MQTT connection closed')
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

module.exports = {
  client,
  setIO,
  shutdown
}

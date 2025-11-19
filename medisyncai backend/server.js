const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
require('dotenv').config()
const connectDB = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const patientRoutes = require('./routes/patientRoutes')
const cors = require('cors')
const Vital = require('./models/Vital')
const mqttClient = require('./routes/mqttClient')
const sensorRoutes = require('./routes/sensorRoutes')
const deviceRoutes = require('./routes/deviceRoutes')
connectDB()

const app = express()
const server = http.createServer(app)

// Socket.IO setup
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
})
app.set('io', io)

// Pass Socket.IO to MQTT client
mqttClient.setIO(io)

// Middleware
app.use(cors())
app.use(express.json())

// WebSocket events
io.on('connection', socket => {
  console.log('⚡ New WebSocket connection:', socket.id)

  socket.on('sensorData', async data => {
    console.log('📩 Sensor Data:', data)
    // Broadcast to all connected clients
    io.emit('newSensorData', data)
  })

  socket.on('disconnect', () => {
    console.log('❌ WebSocket disconnected:', socket.id)
  })
})

// Routes
app.get('/', (req, res) => res.send('MediSyncAI Backend Running ✅'))
app.use('/api/auth', authRoutes)
// app.use('/api/patient', patientRoutes)
app.use('/api/sensors', sensorRoutes)
app.use('/api/devices', deviceRoutes)
const PORT = process.env.PORT || 5000
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`))

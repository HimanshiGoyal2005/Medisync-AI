const mongoose = require('mongoose')

const deviceSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true }, // ESP32 UID
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  }
})

module.exports = mongoose.model('Device', deviceSchema)

const mongoose = require('mongoose')

const connectDB = async () => {
  if (!process.env.MONGO_URL) {
    return
  }
  await mongoose.connect(process.env.MONGO_URL)
}

module.exports = connectDB

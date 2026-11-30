const express = require('express')
const app = express()
require('dotenv').config()
const mongoose = require('mongoose')

app.use(express.json())

if (process.env.MONGO_URL) {
  mongoose.connect(process.env.MONGO_URL)
    .then(() => {
      console.log("DB connected")
    })
    .catch((err) => {
      console.log("DB connection error:", err.message)
    })
} else {
  console.warn("MONGO_URL not set; skipping MongoDB connection")
}

app.get('/api', (req, res) => {
  res.send("Get api working+")
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`server running on ${PORT}`)
})

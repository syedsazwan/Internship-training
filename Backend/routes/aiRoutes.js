const express = require('express')
const router = express.Router()
const aiLimiter = require('../middleware/ratelimiter')
const { askAi } = require('../controllers/aiController')

router.post('/ask', aiLimiter, askAi)

module.exports = router

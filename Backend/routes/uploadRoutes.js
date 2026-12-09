const express = require('express')
const router = express.Router()
const upload = require('../middleware/uploadMiddleware')
const { uploadCloudinary } = require('../controllers/uploadController')
const { protect } = require('../middleware/authMiddleware')

router.post('/upload', protect, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ msg: 'Please select a file' })
  }
  res.status(200).json({
    msg: 'file uploaded successfully',
    file: {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
    },
  })
})

router.post('/uploadcloud', protect, upload.single('file'), uploadCloudinary)

module.exports = router

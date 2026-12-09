const cloudinary = require('../config/cloudinary')

const uploadCloudinary = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ msg: 'Please select a file' })
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'task-management' },
        (error, uploadResult) => {
          if (error) {
            return reject(error)
          }
          resolve(uploadResult)
        }
      )
      stream.end(req.file.buffer)
    })

    res.status(200).json({
      msg: 'File uploaded successfully',
      imageUrl: result.secure_url,
      publicId: result.public_id,
    })
  } catch (error) {
    next(error)
  }
}

module.exports = { uploadCloudinary }

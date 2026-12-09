const jwt = require('jsonwebtoken')

const protect = (req, res, next) => {
  try {
    const token = req.cookies?.token
    if (!token) {
      return res.status(401).json({ msg: 'please login' })
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ msg: 'Server authentication configuration error' })
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (error) {
    res.status(401).json({ msg: 'Invalid token' })
  }
}

module.exports = { protect }

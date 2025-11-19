const jwt = require('jsonwebtoken')

const authMiddleware = (roles = []) => {
  return (req, res, next) => {
    try {
      const token = req.headers.authorization?.split(' ')[1]
      if (!token) return res.status(401).json({ msg: 'No token, unauthorized' })

      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      req.user = decoded

      if (roles.length && !roles.includes(req.user.role)) {
        return res.status(403).json({ msg: 'Forbidden: insufficient role' })
      }

      next()
    } catch (error) {
      res.status(401).json({ msg: 'Invalid token' })
    }
  }
}

module.exports = authMiddleware

const express = require('express')
const router = express.Router()
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskControllers')

router.post('/create', createTask)
router.get('/getTask', getTasks)
router.get('/getTask/:id', getTaskById)
router.put('/update/:id', updateTask)
router.delete('/delete/:id', deleteTask)

module.exports = router

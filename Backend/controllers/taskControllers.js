const mongoose = require('mongoose')
const Task = require('../models/Task')

const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority } = req.body
    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ msg: 'Title is required' })
    }
    const task = await Task.create({
      title: title.trim(),
      description,
      status,
      priority,
    })
    res.status(201).json({ msg: 'task created', data: task })
  } catch (error) {
    next(error)
  }
}

const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find()
    res.status(200).json({ success: true, data: tasks })
  } catch (error) {
    next(error)
  }
}

const getTaskById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ msg: 'Invalid task id' })
    }
    const task = await Task.findById(req.params.id)
    if (!task) {
      return res.status(404).json({ msg: 'no task matching id' })
    }
    res.status(200).json({ data: task })
  } catch (error) {
    next(error)
  }
}

const updateTask = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ msg: 'Invalid task id' })
    }
    const { title, description, status, priority } = req.body
    const updates = {}
    if (title !== undefined) updates.title = title
    if (description !== undefined) updates.description = description
    if (status !== undefined) updates.status = status
    if (priority !== undefined) updates.priority = priority

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
    if (!task) {
      return res.status(404).json({ msg: 'no task matching id' })
    }
    res.status(200).json({ msg: 'Task updated successfully', data: task })
  } catch (error) {
    next(error)
  }
}

const deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ msg: 'Invalid task id' })
    }
    const task = await Task.findByIdAndDelete(req.params.id)
    if (!task) {
      return res.status(404).json({ msg: 'no task matching id' })
    }
    res.status(200).json({ msg: 'Task deleted successfully', data: task })
  } catch (error) {
    next(error)
  }
}

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask }

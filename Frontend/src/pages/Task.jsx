import TaskForm from '@/components/TaskForm'
import TaskList from '@/components/TaskList'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import API from '@/services/api'
import { useEffect, useState } from 'react'

const Task = () => {
  const [tasks, setTasks] = useState([])
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium',
  })
  const [editing, setEditing] = useState(false)
  const [editId, setEditId] = useState(null)
  const [feedback, setFeedback] = useState('')

  const fetchTasks = async () => {
    try {
      const response = await API.get('/tasks/getTask')
      setTasks(response.data.data || [])
    } catch (error) {
      setFeedback(error.response?.data?.msg || 'Please log in to view your tasks')
    }
  }

  useEffect(() => {
    let active = true
    const loadTasks = async () => {
      try {
        const response = await API.get('/tasks/getTask')
        if (active) {
          setTasks(response.data.data || [])
        }
      } catch (error) {
        if (active) {
          setFeedback(error.response?.data?.msg || 'Please log in to view your tasks')
        }
      }
    }
    loadTasks()
    return () => {
      active = false
    }
  }, [])

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      status: 'pending',
      priority: 'medium',
    })
    setEditId(null)
    setEditing(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFeedback('')
    try {
      if (editing) {
        await API.put(`/tasks/update/${editId}`, formData)
        setFeedback('Task updated successfully')
      } else {
        await API.post('/tasks/create', formData)
        setFeedback('Task created successfully')
      }
      await fetchTasks()
      resetForm()
    } catch (error) {
      setFeedback(error.response?.data?.msg || 'Error saving task')
    }
  }

  const handleEdit = (task) => {
    setFormData({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
    })
    setEditId(task._id)
    setEditing(true)
  }

  const handleDelete = async (id) => {
    setFeedback('')
    try {
      await API.delete(`/tasks/delete/${id}`)
      setFeedback('Task deleted successfully')
      await fetchTasks()
    } catch (error) {
      setFeedback(error.response?.data?.msg || 'Error deleting task')
    }
  }

  return (
    <div className="bg-gray-100 p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Task management</h1>
        <p className="text-gray-600 mt-1">Manage daily tasks</p>
      </div>

      {feedback && (
        <p className="text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded p-2">
          {feedback}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{editing ? 'Edit Task' : 'Create Task'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <TaskForm
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleSubmit}
            editing={editing}
          />
          {editing && (
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancel Editing
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-xl font-bold">All Tasks: {tasks.length}</h2>
        <TaskList tasks={tasks} onEdit={handleEdit} onDelete={handleDelete} />
      </div>
    </div>
  )
}

export default Task

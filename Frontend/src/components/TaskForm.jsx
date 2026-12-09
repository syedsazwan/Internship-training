import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

const TaskForm = ({ formData, setFormData, onSubmit, editing }) => {
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="task-title" className="text-sm font-medium">
          Task Title
        </label>
        <Input
          id="task-title"
          name="title"
          placeholder="Enter task title"
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label htmlFor="task-description" className="text-sm font-medium">
          Description
        </label>
        <Textarea
          id="task-description"
          name="description"
          placeholder="Enter description"
          value={formData.description}
          onChange={handleChange}
        />
      </div>

      <div>
        <label htmlFor="task-priority" className="text-sm font-medium">
          Priority
        </label>
        <select
          id="task-priority"
          name="priority"
          value={formData.priority}
          onChange={handleChange}
          className="w-full rounded-md border p-2 bg-background"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <div>
        <label htmlFor="task-status" className="text-sm font-medium">
          Status
        </label>
        <select
          id="task-status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="w-full rounded-md border p-2 bg-background"
        >
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <Button type="submit" className="w-full">
        {editing ? 'Update Task' : 'Add Task'}
      </Button>
    </form>
  )
}

export default TaskForm

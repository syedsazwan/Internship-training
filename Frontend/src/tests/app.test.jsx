import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, test, vi, beforeEach } from 'vitest'
import Navbar from '@/components/Navbar'
import Login from '@/components/Login'
import Register from '@/components/Register'
import TaskForm from '@/components/TaskForm'
import TaskList from '@/components/TaskList'
import AIChat from '@/components/ui/AIChat'
import Chat from '@/pages/Chat'
import API from '@/services/api'

vi.mock('@/services/api', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

vi.mock('socket.io-client', () => ({
  io: vi.fn(() => ({
    id: 'socket-123',
    on: vi.fn(),
    emit: vi.fn(),
    disconnect: vi.fn(),
  })),
}))

describe('Frontend components', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('Navbar renders navigation links', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    )
    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText('Task')).toBeInTheDocument()
    expect(screen.getByText('AI')).toBeInTheDocument()
    expect(screen.getByText('Chat')).toBeInTheDocument()
    expect(screen.getByText('Login')).toBeInTheDocument()
  })

  test('Login submits credentials and calls onLogin', async () => {
    const onLogin = vi.fn()
    API.post.mockResolvedValueOnce({
      data: { msg: 'Login Successful', user: { id: '1', name: 'Syed' } },
    })

    render(
      <MemoryRouter>
        <Login onLogin={onLogin} />
      </MemoryRouter>
    )

    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'syed@example.com', name: 'email' },
    })
    fireEvent.change(screen.getByPlaceholderText('Enter password'), {
      target: { value: 'secret123', name: 'password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Login' }))

    await waitFor(() => {
      expect(API.post).toHaveBeenCalledWith('/auth/login', {
        email: 'syed@example.com',
        password: 'secret123',
      })
      expect(onLogin).toHaveBeenCalledWith({ id: '1', name: 'Syed' })
    })
  })

  test('Register submits form and displays backend msg', async () => {
    API.post.mockResolvedValueOnce({
      data: { msg: 'User registered successfully' },
    })

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    )

    fireEvent.change(screen.getByPlaceholderText('Enter your name'), {
      target: { value: 'Syed', name: 'name' },
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'syed@example.com', name: 'email' },
    })
    fireEvent.change(screen.getByPlaceholderText('Enter password'), {
      target: { value: 'secret123', name: 'password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))

    await waitFor(() => {
      expect(screen.getByText('User registered successfully')).toBeInTheDocument()
    })
  })

  test('TaskForm and TaskList handle create, edit, and delete callbacks', () => {
    const setFormData = vi.fn()
    const onSubmit = vi.fn((e) => e.preventDefault())
    const onEdit = vi.fn()
    const onDelete = vi.fn()

    render(
      <>
        <TaskForm
          formData={{
            title: 'Write tests',
            description: 'Add Vitest cases',
            priority: 'high',
            status: 'pending',
          }}
          setFormData={setFormData}
          onSubmit={onSubmit}
          editing={false}
        />
        <TaskList
          tasks={[
            {
              _id: 'task-1',
              title: 'Existing task',
              description: 'Details',
              priority: 'medium',
              status: 'in-progress',
            },
          ]}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Add Task' }))
    expect(onSubmit).toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
    expect(onEdit).toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onDelete).toHaveBeenCalledWith('task-1')
  })

  test('AIChat submits prompt and renders answer', async () => {
    API.post.mockResolvedValueOnce({ data: { answer: 'Hello from AI' } })

    render(<AIChat />)

    fireEvent.change(screen.getByPlaceholderText('Ask anything...'), {
      target: { value: 'Explain promises' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Ask AI' }))

    await waitFor(() => {
      expect(screen.getByText('Hello from AI')).toBeInTheDocument()
    })
  })

  test('Chat renders One-to-One Chat interface', () => {
    render(<Chat />)
    expect(screen.getByText('One-to-One Chat')).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText("Enter Receiver's User ID (MongoDB _id)")
    ).toBeInTheDocument()
  })
})

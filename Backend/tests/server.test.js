process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret'

const request = require('supertest')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')

jest.mock('../config/db', () => jest.fn().mockResolvedValue(undefined))

const mockTaskId = '507f1f77bcf86cd799439012'
const mockUserId = '507f1f77bcf86cd799439011'

jest.mock('../models/Task', () => ({
  find: jest.fn().mockResolvedValue([]),
  findOne: jest.fn(),
  create: jest.fn(),
  findOneAndUpdate: jest.fn(),
  findOneAndDelete: jest.fn(),
}))

jest.mock('../models/User', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  exists: jest.fn(),
}))

jest.mock('../config/openrouter', () =>
  jest.fn(() => ({
    chat: {
      completions: {
        create: jest.fn().mockResolvedValue({
          choices: [{ message: { content: 'Mock AI answer' } }],
        }),
      },
    },
  }))
)

const Task = require('../models/Task')
const User = require('../models/User')
const app = require('../server')

const validToken = jwt.sign({ id: mockUserId }, process.env.JWT_SECRET)

describe('JWT authentication and protected routes', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('GET /api health check works', async () => {
    const res = await request(app).get('/api')
    expect(res.statusCode).toBe(200)
    expect(res.text).toBe('Get api working')
  })

  test('should reject req without token with 401', async () => {
    const res = await request(app).get('/tasks/getTask')
    expect(res.statusCode).toBe(401)
  })

  test('should reject req with invalid token with 401', async () => {
    const res = await request(app)
      .get('/tasks/getTask')
      .set('Cookie', ['token=invalid.jwt.token'])
    expect(res.statusCode).toBe(401)
  })

  test('allow request with valid token', async () => {
    Task.find.mockResolvedValueOnce([])
    const res = await request(app)
      .get('/tasks/getTask')
      .set('Cookie', [`token=${validToken}`])

    expect(res.statusCode).toBe(200)
    expect(res.body.success).toBe(true)
    expect(Task.find).toHaveBeenCalledWith({ user: mockUserId })
  })
})

describe('Auth routes', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('POST /auth/register registers a new user', async () => {
    User.findOne.mockResolvedValueOnce(null)
    User.create.mockResolvedValueOnce({
      _id: mockUserId,
      name: 'Alice',
      email: 'alice@example.com',
    })

    const res = await request(app).post('/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    })

    expect(res.statusCode).toBe(201)
    expect(res.body.msg).toBe('User registered successfully')
    expect(res.body.user.email).toBe('alice@example.com')
    expect(res.body.user.password).toBeUndefined()
  })

  test('POST /auth/login issues httpOnly cookie on valid credentials', async () => {
    const hashedPassword = await bcrypt.hash('password123', 10)
    User.findOne.mockResolvedValueOnce({
      _id: mockUserId,
      name: 'Alice',
      email: 'alice@example.com',
      password: hashedPassword,
      role: 'user',
    })

    const res = await request(app).post('/auth/login').send({
      email: 'alice@example.com',
      password: 'password123',
    })

    expect(res.statusCode).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.headers['set-cookie']).toBeDefined()
    expect(res.headers['set-cookie'][0]).toContain('token=')
  })
})

describe('Task CRUD routes', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('POST /tasks/create creates a task for authenticated user', async () => {
    const created = {
      _id: mockTaskId,
      title: 'Test Task',
      description: 'Desc',
      status: 'pending',
      priority: 'medium',
      user: mockUserId,
    }
    Task.create.mockResolvedValueOnce(created)

    const res = await request(app)
      .post('/tasks/create')
      .set('Cookie', [`token=${validToken}`])
      .send({ title: 'Test Task', description: 'Desc' })

    expect(res.statusCode).toBe(201)
    expect(res.body.data.title).toBe('Test Task')
    expect(Task.create).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Test Task', user: mockUserId })
    )
  })

  test('PUT /tasks/update/:id updates task owned by user', async () => {
    const updated = { _id: mockTaskId, title: 'Updated', status: 'completed' }
    Task.findOneAndUpdate.mockResolvedValueOnce(updated)

    const res = await request(app)
      .put(`/tasks/update/${mockTaskId}`)
      .set('Cookie', [`token=${validToken}`])
      .send({ title: 'Updated', status: 'completed' })

    expect(res.statusCode).toBe(200)
    expect(res.body.data.status).toBe('completed')
  })

  test('DELETE /tasks/delete/:id deletes task owned by user', async () => {
    Task.findOneAndDelete.mockResolvedValueOnce({ _id: mockTaskId })

    const res = await request(app)
      .delete(`/tasks/delete/${mockTaskId}`)
      .set('Cookie', [`token=${validToken}`])

    expect(res.statusCode).toBe(200)
    expect(res.body.msg).toBe('Task deleted successfully')
  })
})

describe('AI chatbot and upload routes', () => {
  test('POST /ai/ask rejects empty prompt with 400', async () => {
    const res = await request(app).post('/ai/ask').send({ prompt: '   ' })
    expect(res.statusCode).toBe(400)
  })

  test('POST /ai/ask returns AI answer for valid prompt', async () => {
    const res = await request(app).post('/ai/ask').send({ prompt: 'Hello AI' })
    expect(res.statusCode).toBe(200)
    expect(res.body.answer).toBe('Mock AI answer')
  })

  test('POST /api/upload rejects unauthenticated request with 401', async () => {
    const res = await request(app).post('/api/upload')
    expect(res.statusCode).toBe(401)
  })

  test('POST /api/upload accepts authenticated file upload', async () => {
    const res = await request(app)
      .post('/api/upload')
      .set('Cookie', [`token=${validToken}`])
      .attach('file', Buffer.from('hello world'), 'hello.txt')

    expect(res.statusCode).toBe(200)
    expect(res.body.file.originalname).toBe('hello.txt')
  })
})

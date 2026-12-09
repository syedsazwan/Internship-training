const request = require('supertest')
const app = require('../app')

describe('student api testing', () => {
  test('should return all students', async () => {
    const res = await request(app).get('/getStudents')
    expect(res.statusCode).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.length).toBeGreaterThan(0)
  })

  test('should return single student', async () => {
    const res = await request(app).get('/getStudents/2')
    expect(res.statusCode).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.name).toBe('test_user2')
  })

  test('should return 404 for unknown student', async () => {
    const res = await request(app).get('/getStudents/999')
    expect(res.statusCode).toBe(404)
    expect(res.body.success).toBe(false)
  })
})

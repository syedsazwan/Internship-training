import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function Register({ onSwitch }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleRegister = async (e) => {
    e.preventDefault()

    try {
      setLoading(true)
      setMessage('')

      const response = await api.post('/auth/register', formData)

      setMessage(response.data.msg || response.data.message || 'Registration successful')

      setFormData({
        name: '',
        email: '',
        password: '',
      })
    } catch (error) {
      setMessage(error.response?.data?.msg || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex justify-center py-8 px-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Create Account</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <Input
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <Input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <Input
              name="password"
              type="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </Button>
          </form>

          {message && <p className="text-center text-sm mt-4">{message}</p>}

          <p className="text-center text-sm mt-4">
            Already have an account?{' '}
            {typeof onSwitch === 'function' ? (
              <button
                type="button"
                onClick={onSwitch}
                className="text-blue-600 font-semibold"
              >
                Login
              </button>
            ) : (
              <Link to="/login" className="text-blue-600 font-semibold">
                Login
              </Link>
            )}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default Register

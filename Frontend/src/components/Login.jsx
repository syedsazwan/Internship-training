import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function Login({ onLogin, onSwitch }) {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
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

  const handleLogin = async (e) => {
    e.preventDefault()

    try {
      setLoading(true)
      setMessage('')

      const response = await api.post('/auth/login', formData)

      setMessage(response.data.msg || 'Login successful')

      if (typeof onLogin === 'function') {
        onLogin(response.data.user)
      }

      navigate('/')
    } catch (error) {
      setMessage(error.response?.data?.msg || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex justify-center py-8 px-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Welcome Back</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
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
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          {message && <p className="text-center text-sm mt-4">{message}</p>}

          <p className="text-center text-sm mt-4">
            Don&apos;t have an account?{' '}
            {typeof onSwitch === 'function' ? (
              <button
                type="button"
                onClick={onSwitch}
                className="text-blue-600 font-semibold"
              >
                Register
              </button>
            ) : (
              <Link to="/register" className="text-blue-600 font-semibold">
                Register
              </Link>
            )}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default Login

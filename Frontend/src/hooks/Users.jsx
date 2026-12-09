import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  Table,
  TableHeader,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
} from '@/components/ui/table'

const Users = () => {
  const [users, setUsers] = useState([])

  useEffect(() => {
    let active = true
    const fetchUsers = async () => {
      try {
        const response = await axios.get(
          'https://jsonplaceholder.typicode.com/users'
        )
        if (active) {
          setUsers(response.data)
        }
      } catch {
        // Ignore network errors in demo widget
      }
    }
    fetchUsers()
    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <h1>User Names</h1>
      <hr />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export default Users

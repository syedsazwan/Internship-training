import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const Chat = () => {
  const [status, setStatus] = useState('Disconnected')
  const [myId, setMyId] = useState('')
  const [receiverId, setReceiverId] = useState('')
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const socketRef = useRef(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      withCredentials: true,
    })
    socketRef.current = socket

    socket.on('connect', () => {
      setStatus('Connected')
      setMyId(socket.id)
      setError('')
    })

    socket.on('disconnect', () => {
      setStatus('Disconnected')
    })

    socket.on('connect_error', (err) => {
      setStatus(`Error: ${err.message}`)
    })

    socket.on('receive_msg', (message) => {
      setMessages((prev) => [
        ...prev,
        {
          from: 'them',
          content: message.content,
          id: message._id || Date.now(),
        },
      ])
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = () => {
    const messageContent = input.trim()
    if (!messageContent) return
    if (!receiverId.trim()) {
      setError('Please enter a Receiver ID')
      return
    }
    if (!socketRef.current) return

    setError('')
    socketRef.current.emit(
      'chat_message',
      { receiverId: receiverId.trim(), content: messageContent },
      (ack) => {
        if (ack?.success) {
          setMessages((prev) => [
            ...prev,
            {
              from: 'me',
              content: ack.message?.content || messageContent,
              id: ack.message?._id || Date.now(),
            },
          ])
        } else {
          setError(ack?.message || 'Failed to send message')
        }
      }
    )
    setInput('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      sendMessage()
    }
  }

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 border rounded shadow bg-white">
      <h1 className="text-2xl font-bold mb-1">One-to-One Chat</h1>

      <p className="text-sm mb-1">
        <span className="font-semibold">Status: </span>
        <span className={status === 'Connected' ? 'text-green-600' : 'text-red-500'}>
          {status}
        </span>
      </p>

      {myId && (
        <p className="text-xs text-gray-500 mb-4 break-all">
          <span className="font-semibold">Your Socket ID: </span>
          {myId}
        </p>
      )}

      {error && (
        <p className="text-sm text-red-600 mb-3">{error}</p>
      )}

      <div className="mb-3">
        <input
          type="text"
          placeholder="Enter Receiver's User ID (MongoDB _id)"
          value={receiverId}
          onChange={(e) => setReceiverId(e.target.value)}
          className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="border rounded h-64 overflow-y-auto p-3 mb-3 bg-gray-50 flex flex-col gap-1">
        {messages.length === 0 && (
          <p className="text-gray-400 text-sm text-center mt-20">
            No messages yet
          </p>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`text-sm px-3 py-1 rounded w-fit max-w-xs ${
              msg.from === 'me'
                ? 'bg-blue-100 self-end text-right'
                : 'bg-gray-200 self-start'
            }`}
          >
            {msg.content}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={sendMessage}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm"
        >
          Send
        </button>
      </div>
    </div>
  )
}

export default Chat

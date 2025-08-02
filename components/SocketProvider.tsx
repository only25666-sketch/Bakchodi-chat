'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'
import { useSession } from 'next-auth/react'

interface SocketContextType {
  socket: Socket | null
  isConnected: boolean
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false
})

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}

interface SocketProviderProps {
  children: ReactNode
}

export default function SocketProvider({ children }: SocketProviderProps) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const { data: session } = useSession()

  useEffect(() => {
    if (session?.user?.id) {
      const socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_IO_URL || window.location.origin, {
        path: '/api/socket',
        addTrailingSlash: false
      })

      socketInstance.on('connect', () => {
        console.log('Connected to Socket.IO server')
        setIsConnected(true)
        // Join user room
        socketInstance.emit('join', session.user.id)
      })

      socketInstance.on('disconnect', () => {
        console.log('Disconnected from Socket.IO server')
        setIsConnected(false)
        // Leave user room
        if (session.user.id) {
          socketInstance.emit('leave', session.user.id)
        }
      })

      socketInstance.on('connect_error', (error) => {
        console.error('Socket.IO connection error:', error)
        setIsConnected(false)
      })

      setSocket(socketInstance)

      return () => {
        if (session.user.id) {
          socketInstance.emit('leave', session.user.id)
        }
        socketInstance.disconnect()
      }
    }
  }, [session?.user?.id])

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  )
}

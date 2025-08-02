'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useSocket } from './SocketProvider'
import UserList from './UserList'
import ChatWindow from './ChatWindow'
import ChatHeader from './ChatHeader'
import { User, Message } from '@prisma/client'

interface ExtendedUser extends User {
  _count?: {
    sentMessages: number
    receivedMessages: number
  }
}

interface ExtendedMessage extends Message {
  sender: {
    id: string
    name: string | null
    image: string | null
  }
  receiver: {
    id: string
    name: string | null
    image: string | null
  }
}

export default function ChatLayout() {
  const { data: session } = useSession()
  const { socket, isConnected } = useSocket()
  const [users, setUsers] = useState<ExtendedUser[]>([])
  const [selectedUser, setSelectedUser] = useState<ExtendedUser | null>(null)
  const [messages, setMessages] = useState<ExtendedMessage[]>([])
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set())
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  // Fetch users on component mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('/api/users')
        if (response.ok) {
          const usersData = await response.json()
          setUsers(usersData)
        }
      } catch (error) {
        console.error('Error fetching users:', error)
      } finally {
        setLoading(false)
      }
    }

    if (session?.user?.id) {
      fetchUsers()
    }
  }, [session?.user?.id])

  // Fetch messages for selected user
  useEffect(() => {
    const fetchMessages = async () => {
      if (selectedUser && session?.user?.id) {
        try {
          const response = await fetch(`/api/messages?userId=${selectedUser.id}`)
          if (response.ok) {
            const messagesData = await response.json()
            setMessages(messagesData)
          }
        } catch (error) {
          console.error('Error fetching messages:', error)
        }
      }
    }

    fetchMessages()
  }, [selectedUser, session?.user?.id])

  // Socket event listeners
  useEffect(() => {
    if (!socket) return

    // Handle receiving messages
    socket.on('receive-message', (message: ExtendedMessage) => {
      setMessages(prev => [...prev, message])
    })

    // Handle message sent confirmation
    socket.on('message-sent', (message: ExtendedMessage) => {
      setMessages(prev => [...prev, message])
    })

    // Handle user online/offline status
    socket.on('user-online', (userId: string) => {
      setOnlineUsers(prev => new Set([...prev, userId]))
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, isOnline: true } : user
      ))
    })

    socket.on('user-offline', (userId: string) => {
      setOnlineUsers(prev => {
        const newSet = new Set(prev)
        newSet.delete(userId)
        return newSet
      })
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, isOnline: false } : user
      ))
    })

    // Handle typing indicators
    socket.on('user-typing', (userId: string) => {
      setTypingUsers(prev => new Set([...prev, userId]))
    })

    socket.on('user-stop-typing', (userId: string) => {
      setTypingUsers(prev => {
        const newSet = new Set(prev)
        newSet.delete(userId)
        return newSet
      })
    })

    return () => {
      socket.off('receive-message')
      socket.off('message-sent')
      socket.off('user-online')
      socket.off('user-offline')
      socket.off('user-typing')
      socket.off('user-stop-typing')
    }
  }, [socket])

  const handleSendMessage = (content: string) => {
    if (socket && selectedUser && session?.user?.id && content.trim()) {
      socket.emit('send-message', {
        content: content.trim(),
        senderId: session.user.id,
        receiverId: selectedUser.id
      })
    }
  }

  const handleTyping = () => {
    if (socket && selectedUser && session?.user?.id) {
      socket.emit('typing', {
        userId: session.user.id,
        receiverId: selectedUser.id
      })
    }
  }

  const handleStopTyping = () => {
    if (socket && selectedUser && session?.user?.id) {
      socket.emit('stop-typing', {
        userId: session.user.id,
        receiverId: selectedUser.id
      })
    }
  }

  if (!session) {
    return null
  }

  return (
    <div className="flex h-screen bg-whatsapp-background">
      {/* Sidebar with user list */}
      <div className="w-1/3 min-w-[320px] bg-white border-r border-gray-200 flex flex-col">
        <ChatHeader 
          user={session.user}
          isConnected={isConnected}
          onSignOut={() => signOut({ callbackUrl: '/auth/signin' })}
        />
        <UserList
          users={users}
          selectedUser={selectedUser}
          onSelectUser={setSelectedUser}
          currentUserId={session.user.id!}
          onlineUsers={onlineUsers}
          loading={loading}
        />
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <ChatWindow
            selectedUser={selectedUser}
            messages={messages}
            currentUserId={session.user.id!}
            onSendMessage={handleSendMessage}
            onTyping={handleTyping}
            onStopTyping={handleStopTyping}
            isTyping={typingUsers.has(selectedUser.id)}
            isConnected={isConnected}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-whatsapp-chat">
            <div className="text-center">
              <div className="w-32 h-32 bg-whatsapp-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg 
                  className="w-16 h-16 text-whatsapp-primary" 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Welcome to Bakchodi Chat
              </h3>
              <p className="text-gray-500">
                Select a user from the sidebar to start chatting
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

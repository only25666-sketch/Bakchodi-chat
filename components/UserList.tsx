'use client'

import { User } from '@prisma/client'
import Image from 'next/image'
import { formatDistanceToNow } from 'date-fns'

interface ExtendedUser extends User {
  _count?: {
    sentMessages: number
    receivedMessages: number
  }
}

interface UserListProps {
  users: ExtendedUser[]
  selectedUser: ExtendedUser | null
  onSelectUser: (user: ExtendedUser) => void
  currentUserId: string
  onlineUsers: Set<string>
  loading: boolean
}

export default function UserList({
  users,
  selectedUser,
  onSelectUser,
  currentUserId,
  onlineUsers,
  loading
}: UserListProps) {
  if (loading) {
    return (
      <div className="flex-1 p-4">
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-3 p-3 animate-pulse">
              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center">
          <svg 
            className="w-16 h-16 text-gray-400 mx-auto mb-4" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM9 9a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <p className="text-gray-500">No other users found</p>
          <p className="text-sm text-gray-400 mt-1">
            Invite others to join the chat!
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-3">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Contacts ({users.length})
        </h2>
        <div className="space-y-1">
          {users.map((user) => {
            const isOnline = user.isOnline || onlineUsers.has(user.id)
            const isSelected = selectedUser?.id === user.id
            
            return (
              <button
                key={user.id}
                onClick={() => onSelectUser(user)}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors hover:bg-gray-50 ${
                  isSelected ? 'bg-whatsapp-primary/10 border-l-4 border-whatsapp-primary' : ''
                }`}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt={user.name || 'User'}
                        width={48}
                        height={48}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-whatsapp-primary text-white font-semibold">
                        {user.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                    )}
                  </div>
                  {isOnline && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                  )}
                </div>
                
                <div className="flex-1 text-left">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900 truncate">
                      {user.name || 'Unknown User'}
                    </h3>
                    {!isOnline && user.lastSeen && (
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(user.lastSeen), { addSuffix: true })}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500 truncate">
                      {isOnline ? (
                        <span className="text-green-600 font-medium">Online</span>
                      ) : (
                        `Last seen ${formatDistanceToNow(new Date(user.lastSeen), { addSuffix: true })}`
                      )}
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

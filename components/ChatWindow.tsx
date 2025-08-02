'use client'

import { User, Message } from '@prisma/client'
import MessageList from './MessageList'
import MessageInput from './MessageInput'
import Image from 'next/image'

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

interface ChatWindowProps {
  selectedUser: ExtendedUser
  messages: ExtendedMessage[]
  currentUserId: string
  onSendMessage: (content: string) => void
  onTyping: () => void
  onStopTyping: () => void
  isTyping: boolean
  isConnected: boolean
}

export default function ChatWindow({
  selectedUser,
  messages,
  currentUserId,
  onSendMessage,
  onTyping,
  onStopTyping,
  isTyping,
  isConnected
}: ChatWindowProps) {
  return (
    <div className="flex flex-col h-full bg-whatsapp-chat">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200">
              {selectedUser.image ? (
                <Image
                  src={selectedUser.image}
                  alt={selectedUser.name || 'User'}
                  width={40}
                  height={40}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-whatsapp-primary text-white font-semibold text-sm">
                  {selectedUser.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}
            </div>
            {selectedUser.isOnline && (
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
            )}
          </div>
          
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">
              {selectedUser.name || 'Unknown User'}
            </h3>
            <p className="text-sm text-gray-500">
              {isTyping ? (
                <span className="text-whatsapp-primary">typing...</span>
              ) : selectedUser.isOnline ? (
                'Online'
              ) : (
                'Offline'
              )}
            </p>
          </div>

          {/* Connection status indicator */}
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-xs text-gray-500">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-hidden">
        <MessageList 
          messages={messages} 
          currentUserId={currentUserId} 
        />
      </div>

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200">
        <MessageInput
          onSendMessage={onSendMessage}
          onTyping={onTyping}
          onStopTyping={onStopTyping}
          disabled={!isConnected}
        />
      </div>
    </div>
  )
}

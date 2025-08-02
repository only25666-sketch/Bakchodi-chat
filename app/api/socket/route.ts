import { NextRequest } from 'next/server'
import { Server as SocketIOServer } from 'socket.io'
import { Server as NetServer } from 'http'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

interface SocketServerResponse extends Response {
  socket: {
    server: NetServer & {
      io?: SocketIOServer
    }
  }
}

const SocketHandler = (req: NextRequest, res: SocketServerResponse) => {
  if (res.socket.server.io) {
    console.log('Socket.IO already running')
  } else {
    console.log('Starting Socket.IO server...')
    
    const io = new SocketIOServer(res.socket.server, {
      path: '/api/socket',
      addTrailingSlash: false,
      cors: {
        origin: process.env.NEXTAUTH_URL || "http://localhost:3000",
        methods: ["GET", "POST"]
      }
    })

    res.socket.server.io = io

    io.on('connection', (socket) => {
      console.log('User connected:', socket.id)

      // Handle user joining
      socket.on('join', async (userId: string) => {
        socket.join(`user_${userId}`)
        
        // Update user online status
        await prisma.user.update({
          where: { id: userId },
          data: { 
            isOnline: true,
            lastSeen: new Date()
          }
        })

        // Broadcast user online status
        socket.broadcast.emit('user-online', userId)
      })

      // Handle user leaving
      socket.on('leave', async (userId: string) => {
        socket.leave(`user_${userId}`)
        
        // Update user offline status
        await prisma.user.update({
          where: { id: userId },
          data: { 
            isOnline: false,
            lastSeen: new Date()
          }
        })

        // Broadcast user offline status
        socket.broadcast.emit('user-offline', userId)
      })

      // Handle sending messages
      socket.on('send-message', async (data: {
        content: string
        senderId: string
        receiverId: string
      }) => {
        try {
          // Save message to database
          const message = await prisma.message.create({
            data: {
              content: data.content,
              senderId: data.senderId,
              receiverId: data.receiverId
            },
            include: {
              sender: {
                select: {
                  id: true,
                  name: true,
                  image: true
                }
              },
              receiver: {
                select: {
                  id: true,
                  name: true,
                  image: true
                }
              }
            }
          })

          // Send to receiver
          io.to(`user_${data.receiverId}`).emit('receive-message', message)
          
          // Confirm to sender
          socket.emit('message-sent', message)
        } catch (error) {
          console.error('Error sending message:', error)
          socket.emit('error', 'Failed to send message')
        }
      })

      // Handle typing indicators
      socket.on('typing', (data: { userId: string, receiverId: string }) => {
        socket.to(`user_${data.receiverId}`).emit('user-typing', data.userId)
      })

      socket.on('stop-typing', (data: { userId: string, receiverId: string }) => {
        socket.to(`user_${data.receiverId}`).emit('user-stop-typing', data.userId)
      })

      // Handle message read status
      socket.on('mark-read', async (data: { messageId: string, userId: string }) => {
        try {
          await prisma.message.update({
            where: { id: data.messageId },
            data: { 
              isRead: true,
              readAt: new Date()
            }
          })

          // Notify sender that message was read
          const message = await prisma.message.findUnique({
            where: { id: data.messageId },
            select: { senderId: true }
          })

          if (message) {
            io.to(`user_${message.senderId}`).emit('message-read', data.messageId)
          }
        } catch (error) {
          console.error('Error marking message as read:', error)
        }
      })

      // Handle disconnection
      socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id)
      })
    })
  }

  return new Response('Socket.IO server initialized', { status: 200 })
}

export { SocketHandler as GET, SocketHandler as POST }

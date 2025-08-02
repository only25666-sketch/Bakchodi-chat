import { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { prisma } from './prisma'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    session: async ({ session, token }) => {
      if (session?.user?.email) {
        const user = await prisma.user.findUnique({
          where: { email: session.user.email },
          select: { id: true, isAdmin: true, isOnline: true }
        })
        
        if (user) {
          session.user.id = user.id
          session.user.isAdmin = user.isAdmin
          session.user.isOnline = user.isOnline
        }
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  events: {
    signIn: async ({ user }) => {
      if (user.email) {
        await prisma.user.update({
          where: { email: user.email },
          data: { 
            isOnline: true,
            lastSeen: new Date()
          }
        })
      }
    },
    signOut: async ({ session }) => {
      if (session?.user?.email) {
        await prisma.user.update({
          where: { email: session.user.email },
          data: { 
            isOnline: false,
            lastSeen: new Date()
          }
        })
      }
    }
  }
}

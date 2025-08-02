# 🚀 Bakchodi Chat Web App

A fully functional, real-time messaging application built with Next.js, featuring WhatsApp-like UI, Socket.IO for instant messaging, PostgreSQL database, and Google OAuth authentication.

## 🚀 Features

- **Real-time messaging** with Socket.IO
- **Google OAuth authentication** via NextAuth.js
- **WhatsApp-like responsive UI** with TailwindCSS
- **Message history** stored in PostgreSQL
- **Online/offline status tracking**
- **Typing indicators**
- **Admin panel** for user and message management
- **Mobile-responsive design**

## 📦 Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TailwindCSS
- **Authentication:** NextAuth.js with Google OAuth
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL with Prisma ORM
- **Real-time:** Socket.IO
- **Deployment:** Vercel (frontend/backend), Railway/Neon (database)

## 🛠️ Installation & Setup

### Prerequisites

- Node.js 18+ 
- PostgreSQL database (local or cloud)
- Google OAuth credentials

### 1. Clone the repository

```bash
git clone <repository-url>
cd bakchodi-chat-app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Setup

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Required environment variables:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/chatapp?schema=public"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### 4. Database Setup

#### Option A: Local PostgreSQL

1. Install PostgreSQL locally
2. Create a database named `chatapp`
3. Update `DATABASE_URL` in `.env.local`

#### Option B: Cloud Database (Recommended)

**Using Neon (Free tier available):**
1. Visit [neon.tech](https://neon.tech)
2. Create a free account and project
3. Copy the connection string to `DATABASE_URL`

**Using Railway:**
1. Visit [railway.app](https://railway.app)
2. Create a PostgreSQL service
3. Copy the connection string to `DATABASE_URL`

### 5. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized origins:
   - `http://localhost:3000` (development)
   - Your production domain
6. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://yourdomain.com/api/auth/callback/google`

### 6. Initialize Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# (Optional) Open Prisma Studio to view data
npm run db:studio
```

### 7. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── auth/          # NextAuth.js routes
│   │   ├── messages/      # Message CRUD operations
│   │   ├── users/         # User management
│   │   ├── admin/         # Admin panel APIs
│   │   └── socket/        # Socket.IO server
│   ├── auth/              # Authentication pages
│   ├── chat/              # Main chat interface
│   ├── admin/             # Admin panel
│   ├���─ profile/           # User profile page
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page (redirects)
│   └── globals.css        # Global styles
├── components/            # Reusable components
│   ├── ChatLayout.tsx     # Main chat layout
│   ├── UserList.tsx       # User sidebar
│   ├── ChatWindow.tsx     # Chat messages area
│   ├── MessageList.tsx    # Message display
│   ├── MessageInput.tsx   # Message input form
│   ├── ChatHeader.tsx     # Chat header
│   ├── SocketProvider.tsx # Socket.IO context
│   └── SessionProvider.tsx # NextAuth session context
├── lib/                   # Utility functions
│   ├── auth.ts           # NextAuth configuration
│   └── prisma.ts         # Prisma client
├── prisma/               # Database schema
│   └── schema.prisma     # Prisma schema
├── .env.example          # Environment template
└── README.md             # This file
```

## 🎯 Usage

### For Regular Users

1. **Sign In:** Click "Continue with Google" on the login page
2. **View Users:** See all registered users in the left sidebar
3. **Start Chat:** Click on any user to start a conversation
4. **Send Messages:** Type in the message input and press Enter
5. **Real-time Updates:** Messages appear instantly for both users
6. **Online Status:** See who's online with green indicators
7. **Profile:** Click the settings icon to view/edit your profile

### For Administrators

1. **Access Admin Panel:** Navigate to `/admin`
2. **View Statistics:** See total users, messages, and online users
3. **Manage Users:** View all users, their status, and message counts
4. **Monitor Messages:** View all messages in the system
5. **Moderation:** Delete inappropriate messages if needed

## 🚦 API Endpoints

### Authentication
- `GET/POST /api/auth/[...nextauth]` - NextAuth.js handlers

### Messages
- `GET /api/messages?userId=<id>` - Get message history
- `POST /api/messages` - Send a new message

### Users
- `GET /api/users` - Get all users (excluding current user)
- `PATCH /api/users/status` - Update online status

### Admin (Protected)
- `GET /api/admin/users` - Get all users with statistics
- `GET /api/admin/messages` - Get all messages

### Socket.IO Events

#### Client to Server
- `join` - Join user room
- `leave` - Leave user room  
- `send-message` - Send a message
- `typing` - Start typing indicator
- `stop-typing` - Stop typing indicator
- `mark-read` - Mark message as read

#### Server to Client
- `receive-message` - Receive new message
- `message-sent` - Confirm message sent
- `user-online` - User came online
- `user-offline` - User went offline
- `user-typing` - User is typing
- `user-stop-typing` - User stopped typing
- `message-read` - Message was read

## 🚀 Deployment

### Deploy to Vercel (Recommended)

1. **Connect GitHub:** Push your code to GitHub
2. **Import to Vercel:** 
   - Visit [vercel.com](https://vercel.com)
   - Import your GitHub repository
3. **Environment Variables:** Add all environment variables from `.env.local`
4. **Deploy:** Vercel will automatically build and deploy

### Database Deployment

**For Production Database:**
- **Neon:** Already cloud-hosted, just update `DATABASE_URL`
- **Railway:** Deploy PostgreSQL service, update connection string
- **PlanetScale:** MySQL alternative with generous free tier

### Post-Deployment

1. Update Google OAuth settings with production domain
2. Run database migrations: `npm run db:push`
3. Test all functionality in production environment

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ |
| `NEXTAUTH_URL` | Your app's URL | ✅ |
| `NEXTAUTH_SECRET` | Secret for NextAuth.js | ✅ |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | ✅ |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | ✅ |
| `NEXT_PUBLIC_SOCKET_IO_URL` | Socket.IO server URL (optional) | ❌ |

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify `DATABASE_URL` is correct
   - Ensure database is running
   - Run `npm run db:push`

2. **Google OAuth Not Working**
   - Check OAuth credentials
   - Verify authorized origins and redirect URIs
   - Ensure `NEXTAUTH_URL` matches your domain

3. **Socket.IO Connection Issues**
   - Check browser console for errors
   - Verify Socket.IO server is running
   - Check firewall/proxy settings

4. **Messages Not Real-time**
   - Ensure Socket.IO connection is established
   - Check network connectivity
   - Verify both users are online

### Development Tips

- Use `npm run db:studio` to view database data
- Check browser DevTools for Socket.IO connection status
- Use `console.log` in Socket.IO event handlers for debugging
- Monitor Vercel logs for production issues

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [NextAuth.js Documentation](https://next-auth.js.org)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Socket.IO Documentation](https://socket.io/docs)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

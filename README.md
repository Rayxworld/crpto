# Crypto Dashboard - Task-Based Earning Platform

A comprehensive cryptocurrency dashboard with a task-based earning system, multi-chain blockchain support, and secure financial transactions.

## 🚀 Features

### Core Functionality
- **User Authentication**: JWT-based authentication with Google OAuth integration
- **Task System**: Complete tasks to earn USDT rewards
- **Referral Program**: Earn bonuses by inviting friends
- **Multi-Chain Support**: ETH, BSC, Polygon, and other blockchain networks
- **Secure Withdrawals**: Progressive withdrawal levels with time locks and task requirements
- **Real-Time Dashboard**: Live balance updates and transaction tracking

### Task Types
- **Social Media Tasks**: Follow, post, and engage on platforms
- **Referral Tasks**: Invite friends and earn bonuses
- **Progressive Levels**: Unlock higher withdrawal limits by completing tasks

### Fintech Features
- **Blockchain Integration**: Tatum API for secure wallet management
- **Multi-Currency Support**: USDT on various blockchain networks
- **Fraud Prevention**: Task verification and progressive withdrawal limits
- **Transaction History**: Complete audit trail of all financial activities

## 🛠 Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - JSON Web Token authentication
- **Passport.js** - Authentication middleware
- **Tatum API** - Blockchain integration

### Frontend
- **HTML5/CSS3** - Markup and styling
- **Bootstrap 5** - Responsive framework
- **JavaScript (ES6+)** - Client-side scripting
- **ApexCharts** - Data visualization
- **jQuery** - DOM manipulation

## 📋 Prerequisites

Before running this project, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn** package manager
- **Git** for version control

## 🔧 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd UserDashboard
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Environment Configuration

Create a `.env` file in the `backend` directory with the following variables:

```env
# Database
MONGO_URI=mongodb://localhost:27017/cryptodashboard

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here

# Google OAuth (for social login)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

# Session Secret
SESSION_SECRET=your-session-secret-here

# Tatum API (for blockchain operations)
TATUM_API_KEY=your-tatum-api-key
TATUM_BASE_URL=https://api.tatum.io/v3

# Server Configuration
PORT=5000
NODE_ENV=development
```

#### How to Get These Values:

**MongoDB URI:**
- **Local MongoDB**: Use `mongodb://localhost:27017/cryptodashboard` (default)
- **MongoDB Atlas** (Cloud): Sign up at [mongodb.com/atlas](https://www.mongodb.com/atlas), create a cluster, and get the connection string
- **Other providers**: Use connection string from your MongoDB provider

**JWT Secret:**
- Generate a secure random string: `openssl rand -base64 32`
- Or use any long, random string (at least 32 characters)
- Keep this secret and never commit to version control

**Google OAuth Credentials:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the "Google+ API" in APIs & Services
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Set application type to "Web application"
6. Add authorized redirect URIs:
   - `http://localhost:5000/auth/google/callback` (development)
   - Your production domain + `/auth/google/callback` (production)
7. Copy the Client ID and Client Secret

**Session Secret:**
- Generate a secure random string: `openssl rand -hex 32`
- Or use any long, random string (different from JWT secret)

**Tatum API Key:**
1. Sign up at [Tatum Dashboard](https://dashboard.tatum.io/)
2. Create a new account or log in
3. Navigate to "API Keys" section
4. Generate a new API key
5. Copy the API key (starts with `tat_` or similar)
6. **Important**: Start with testnet/sandbox mode first before using mainnet
7. For production, you'll need to upgrade your Tatum account and verify your identity

**Note**: For development, you can use placeholder values for Tatum API initially, but you'll need real credentials for blockchain operations to work.

### 4. Start MongoDB
Ensure MongoDB is running on your system:
```bash
# On macOS with Homebrew
brew services start mongodb/brew/mongodb-community

# On Ubuntu/Debian
sudo systemctl start mongod

# On Windows
net start MongoDB
```

### 5. Start the Backend Server
```bash
cd backend
npm start
# or for development with auto-reload
npm run dev
```

The backend server will start on `http://localhost:5000`

### 6. Start the Frontend
Open `UserDashboard/index.html` in your web browser or serve it using a local server:

```bash
# Using Python (if available)
cd UserDashboard
python -m http.server 3000

# Or using Node.js http-server
npx http-server UserDashboard -p 3000
```

The frontend will be available at `http://localhost:3000`

## 📖 Usage Guide

### For New Users

1. **Sign Up**: Create an account using email/password or Google OAuth
2. **Complete Profile**: Add your wallet addresses for different blockchains
3. **Make First Deposit**: Send USDT to your generated deposit address
4. **Start Earning**: Complete available tasks to earn rewards
5. **Withdraw Earnings**: Request withdrawals after meeting requirements

### Task Completion Process

1. **Browse Tasks**: Visit the Tasks page to see available earning opportunities
2. **Complete Tasks**: Follow instructions for each task (social media, referrals, etc.)
3. **Verification**: Tasks are verified automatically or by admin review
4. **Earn Rewards**: Completed tasks add USDT to your balance

### Withdrawal System

The platform uses a progressive withdrawal system:

- **Level 1**: First withdrawal (24h after deposit)
- **Level 2**: Second withdrawal (48h after first, requires 3 tasks)
- **Level 3**: Third withdrawal (72h after second, requires 2 tasks)
- **Level 4**: Fourth withdrawal (142h after third, requires 1 task)

### Referral Program

1. **Get Referral Code**: Find your unique code in account settings
2. **Share Code**: Invite friends to sign up using your code
3. **Earn Bonuses**: Receive rewards when referrals complete tasks

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/google` - Google OAuth login
- `POST /api/auth/logout` - User logout

### Tasks
- `GET /api/tasks` - Get user's tasks
- `PUT /api/tasks/:id/complete` - Complete a task
- `POST /api/tasks/create/:level` - Create tasks for withdrawal level

### Financial Operations
- `POST /api/deposits` - Record a deposit
- `POST /api/withdrawals` - Request a withdrawal
- `POST /api/withdrawals/approve/:id` - Admin approval (admin only)

### User Management
- `GET /api/referrals` - Get referral information
- `GET /api/history` - Get transaction history

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for password security
- **Rate Limiting**: Prevents brute force attacks
- **Input Validation**: Sanitizes all user inputs
- **CORS Protection**: Configured for secure cross-origin requests
- **Session Management**: Secure session handling

## 🧪 Testing

### Running Tests
```bash
cd backend
npm test
```

### API Testing with cURL

Test user registration:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'
```

Test task completion:
```bash
curl -X PUT http://localhost:5000/api/tasks/60d5ecb74b24c72b8c8b4567/complete \
  -H "x-auth-token: YOUR_JWT_TOKEN"
```

## 🚀 Deployment

### Production Environment Setup

1. **Set Environment Variables**:
   ```env
   NODE_ENV=production
   MONGO_URI=mongodb://production-server:27017/cryptodashboard
   JWT_SECRET=your-production-jwt-secret
   ```

2. **Build for Production**:
   ```bash
   npm run build
   ```

3. **Start Production Server**:
   ```bash
   npm run start:prod
   ```

### Docker Deployment

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Use ESLint for JavaScript linting
- Follow conventional commit messages
- Write comprehensive tests for new features
- Update documentation for API changes

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation in `/docs`
- Contact the development team

## 🗺 Roadmap

### Phase 1 (Current)
- ✅ Basic task system
- ✅ User authentication
- ✅ Multi-chain deposits/withdrawals
- ✅ Referral program

### Phase 2 (Upcoming)
- 🔄 Mobile app development
- 🔄 Advanced analytics dashboard
- 🔄 NFT marketplace integration
- 🔄 DeFi protocol integration

### Phase 3 (Future)
- 🔄 AI-powered task recommendations
- 🔄 Cross-chain bridge support
- 🔄 Governance token implementation
- 🔄 Multi-language support

---

**Note**: This is a fintech application handling real cryptocurrency transactions. Always ensure compliance with local regulations and implement proper KYC/AML procedures in production environments.

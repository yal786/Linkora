# 🎓 Linkora - Campus Collaboration Intelligence Platform

A structured campus collaboration platform that uses intelligent algorithms to match students for meaningful collaboration based on skills, interests, and compatibility.

## 🚀 Quick Start

See [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) for detailed setup guide.

```bash
# Clone the repository
git clone https://github.com/yal786/Linkora.git
cd Linkora/linkora

# Setup backend
cd backend
npm install
cp .env.example .env
# Edit .env with your Supabase credentials
npm run dev

# Setup frontend (in new terminal)
cd frontend
npm install
cp .env.example .env
# Edit .env with your Supabase credentials
npm run dev
```

Then run the SQL migration scripts in Supabase SQL Editor (see Database Setup below).

---

## 🎯 What is Linkora?

Linkora is a structured campus collaboration platform that uses intelligence to match students for meaningful collaboration.

### Key Features

#### 🧠 Intelligence Engine
- **Feed Ranking** - Personalized "For You" feed based on interests and connections
- **Event Recommendations** - Events matched to your skills and interests
- **Community Suggestions** - Communities you're likely to join
- **Compatibility Engine** - Find collaborators with complementary skills
- **Reputation System** - Execution-based credibility (not follower count)
- **Graph Ranking** - Connection proximity affects recommendations

#### 👥 Social Features
- **Follow System** - Follow users (no messaging)
- **Profile System** - Skills, bio, department, year
- **Feed System** - Global feed + personalized "For You" feed
- **Post Creation** - Normal posts, events, collaboration requests

#### 🎪 Events & Communities
- **Events** - Create, apply, get recommendations
- **Communities** - Create, join, auto-join intelligence
- **Feedback System** - Rate collaborators after events

#### 📊 Reputation
- **Execution-Based** - Based on feedback, not followers
- **Multiple Criteria** - Contribution, teamwork, reliability, etc.
- **Dynamic** - Updates with each feedback

---

## 🏗️ Architecture

### Backend (Node.js + Express)
```
linkora/backend/
├── controllers/     # Request handlers
├── services/        # Intelligence services
├── routes/          # API routes
├── middleware/      # Auth middleware
└── utils/           # Supabase client
```

### Frontend (React + Vite)
```
linkora/frontend/
├── src/
│   ├── components/  # Reusable components
│   ├── pages/       # Page components
│   ├── context/     # Auth context
│   ├── services/    # API client
│   └── utils/       # Supabase client
```

### Database (Supabase PostgreSQL)
```
Tables:
- users              # User profiles
- posts              # User posts
- events             # Events
- communities        # Communities
- follows            # Follow relationships
- feedback           # Feedback/ratings
- user_skills        # User skills
- skills             # Skill definitions
- event_applications # Event applications
- community_members  # Community memberships
```

---

## 🎨 Design System

### Colors
- **Primary**: `#34213F` (deep muted plum)
- **Accent**: `#6E5A8A` (muted indigo)
- **Surface**: `#F6F5F8` (soft neutral)

### Typography
- **Font**: Inter, system-ui, sans-serif
- **Style**: Academic, professional, structured

### Animations
- **Duration**: 0.3s ease
- **Style**: Smooth, subtle, elegant

---

## 🔧 Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Backend Setup
```bash
cd linkora/backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd linkora/frontend
npm install
npm run dev
```

### Database Setup
1. Open Supabase SQL Editor
2. Run the SQL scripts in this order:
   - `CREATE_TABLES.sql` - Creates base tables
   - `INTELLIGENCE_UPGRADE.sql` - Adds intelligence features
   - `ADD_COMMUNITY_CHAT.sql` - Adds chat functionality
   - `ADD_POST_IMAGE_COLUMNS.sql` - Adds image support
3. Verify tables are created

---

## 📋 Features Checklist

### ✅ Implemented
- [x] User authentication (Supabase Auth)
- [x] Profile setup with skills
- [x] Follow system
- [x] Post creation (normal, event, collaboration)
- [x] Feed system (Global + For You)
- [x] Event creation and recommendations
- [x] Community creation and suggestions
- [x] Feedback system
- [x] Reputation calculation
- [x] Compatibility engine
- [x] Graph-based ranking
- [x] All intelligence services
- [x] Complete design system
- [x] Error handling
- [x] Validation

### 📝 Setup Required
- [ ] Configure Supabase credentials in .env files
- [ ] Run SQL migration scripts in Supabase

---

## 🧪 Testing

### Test User Flow
1. Visit landing page
2. Sign up / Login
3. Complete profile setup
4. Create a post
5. Follow users
6. Check "For You" feed
7. Create an event
8. Check event recommendations
9. Create a community
10. Check community suggestions
11. Find collaborators
12. Give feedback

### Expected Results
- All features work without errors
- Feed shows personalized content
- Recommendations match user profile
- Compatibility shows match percentage
- Reputation updates after feedback

---

## 🐛 Troubleshooting

### Database Errors
**Error**: "Column not found" or "Failed to create..."
**Solution**: Ensure all SQL migration scripts have been run in order

### Backend Connection Issues
**Error**: "Cannot connect to Supabase"
**Solution**: Check `backend/.env` has correct service role key

### Frontend Connection Issues
**Error**: "API not responding"
**Solution**: 
1. Check `frontend/.env` has correct API URL
2. Ensure backend is running on port 5000

---

## 📊 Intelligence Services

### 1. Feed Ranking Service
Ranks posts for "For You" feed based on:
- Following relationship (+3 points)
- Shared department (+2 points)
- Shared skills (+2 points)
- Same community (+2 points)
- Reputation boost
- Recency boost
- Graph proximity

### 2. Event Recommendation Service
Recommends events based on:
- Skill match (40%)
- Department match (20%)
- Community match (20%)
- Graph proximity (10%)
- Reputation (10%)

### 3. Community Auto-Join Service
Suggests communities based on:
- Skill match
- Department match
- Interest similarity
- Graph proximity

### 4. Compatibility Engine
Matches collaborators based on:
- Skill complementarity (40%)
- Shared interests (20%)
- Reputation (15%)
- Cross-department diversity (15%)
- Graph proximity (10%)

### 5. Reputation Service
Calculates reputation from:
- Contribution score
- Skill relevance
- Teamwork
- Reliability
- Leadership
- Weighted average

### 6. Graph Ranking Service
Calculates proximity based on:
- Direct follows
- Shared communities
- Shared events
- Skill overlap

---

## 🚀 Deployment

### Development
```bash
# Backend
cd backend
npm run dev

# Frontend (in new terminal)
cd frontend
npm run dev
```

### Production
1. Run all SQL migration scripts in production Supabase
2. Update environment variables for production
3. Build frontend: `npm run build`
4. Deploy backend to your server (Node.js hosting)
5. Deploy frontend to Vercel/Netlify/similar

See [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) for detailed deployment guide.

---

## 📁 Project Structure

```
linkora/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── communityController.js
│   │   ├── eventController.js
│   │   ├── feedController.js
│   │   ├── feedbackController.js
│   │   ├── followController.js
│   │   ├── matchController.js
│   │   ├── postController.js
│   │   ├── profileController.js
│   │   └── skillController.js
│   ├── services/
│   │   ├── communityAutoJoinService.js
│   │   ├── compatibilityService.js
│   │   ├── eventRecommendationService.js
│   │   ├── feedRankingService.js
│   │   ├── feedService.js
│   │   ├── graphRankingService.js
│   │   └── reputationService.js
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   ├── .env
│   ├── index.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Auth.jsx
│   │   │   ├── ProfileSetup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Feed.jsx
│   │   │   ├── Events.jsx
│   │   │   ├── Communities.jsx
│   │   │   ├── Collaborators.jsx
│   │   │   ├── Feedback.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── Settings.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── supabaseClient.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── CREATE_TABLES.sql           # Database setup
├── INTELLIGENCE_UPGRADE.sql    # Intelligence features
├── ADD_COMMUNITY_CHAT.sql      # Chat functionality
├── ADD_POST_IMAGE_COLUMNS.sql  # Image support
├── SETUP_INSTRUCTIONS.md       # Setup guide
├── DEPLOYMENT_CHECKLIST.md     # Deployment guide
└── README.md                   # You are here
```

---

## 🎯 Current Status

### ✅ Complete
- All backend services and intelligence features
- All frontend pages and components
- Real-time chat functionality
- Image upload support
- Complete design system
- Comprehensive error handling
- Full documentation

---

## 📞 Documentation

- **[SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md)** - Complete setup guide
- **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Deployment guide
- **[API_DOCUMENTATION.md](./backend/API_DOCUMENTATION.md)** - API reference
- **[FRONTEND_GUIDE.md](./frontend/FRONTEND_GUIDE.md)** - Frontend documentation

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ for structured campus collaboration**

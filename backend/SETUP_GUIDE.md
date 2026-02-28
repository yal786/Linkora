# Linkora Backend Setup Guide

## Complete Backend Structure

```
backend/
├── controllers/          (10 files)
│   ├── authController.js
│   ├── communityController.js
│   ├── eventController.js
│   ├── feedbackController.js
│   ├── feedController.js
│   ├── followController.js
│   ├── matchController.js
│   ├── postController.js
│   ├── profileController.js
│   └── skillController.js
├── routes/              (10 files)
│   ├── authRoutes.js
│   ├── communityRoutes.js
│   ├── eventRoutes.js
│   ├── feedbackRoutes.js
│   ├── feedRoutes.js
│   ├── followRoutes.js
│   ├── matchRoutes.js
│   ├── postRoutes.js
│   ├── profileRoutes.js
│   └── skillRoutes.js
├── services/            (3 files)
│   ├── compatibilityService.js
│   ├── feedService.js
│   └── reputationService.js
├── middleware/          (1 file)
│   └── authMiddleware.js
├── utils/               (1 file)
│   └── supabaseClient.js
├── .env
├── index.js
├── package.json
├── API_DOCUMENTATION.md
└── SETUP_GUIDE.md
```

## Database Tables Required

Create these tables in Supabase:

### 1. users
```sql
- id (uuid, primary key)
- email (text, unique)
- name (text)
- bio (text)
- department (text)
- goal (text)
- reputation_score (float, default 0)
- created_at (timestamp)
```

### 2. user_skills
```sql
- id (uuid, primary key)
- user_id (uuid, foreign key -> users.id)
- skill_name (text)
- created_at (timestamp)
```

### 3. follows
```sql
- id (uuid, primary key)
- follower_id (uuid, foreign key -> users.id)
- following_id (uuid, foreign key -> users.id)
- created_at (timestamp)
- UNIQUE(follower_id, following_id)
```

### 4. posts
```sql
- id (uuid, primary key)
- user_id (uuid, foreign key -> users.id)
- content (text)
- media_url (text, nullable)
- created_at (timestamp)
```

### 5. comments
```sql
- id (uuid, primary key)
- post_id (uuid, foreign key -> posts.id)
- user_id (uuid, foreign key -> users.id)
- content (text)
- created_at (timestamp)
```

### 6. events
```sql
- id (uuid, primary key)
- organizer_id (uuid, foreign key -> users.id)
- title (text)
- description (text)
- event_date (timestamp)
- location (text)
- max_participants (integer)
- created_at (timestamp)
```

### 7. event_applications
```sql
- id (uuid, primary key)
- event_id (uuid, foreign key -> events.id)
- user_id (uuid, foreign key -> users.id)
- status (text) -- 'pending', 'approved', 'rejected'
- created_at (timestamp)
- UNIQUE(event_id, user_id)
```

### 8. feedback
```sql
- id (uuid, primary key)
- giver_id (uuid, foreign key -> users.id)
- receiver_id (uuid, foreign key -> users.id)
- rating (float)
- comment (text)
- created_at (timestamp)
```

### 9. communities
```sql
- id (uuid, primary key)
- creator_id (uuid, foreign key -> users.id)
- name (text)
- description (text)
- category (text)
- created_at (timestamp)
```

### 10. community_members
```sql
- id (uuid, primary key)
- community_id (uuid, foreign key -> communities.id)
- user_id (uuid, foreign key -> users.id)
- joined_at (timestamp)
- UNIQUE(community_id, user_id)
```

## Setup Steps

1. **Update .env file**
   ```
   PORT=5000
   SUPABASE_URL=your_actual_supabase_url
   SUPABASE_SERVICE_ROLE_KEY=your_actual_service_role_key
   ```

2. **Create all database tables in Supabase**
   - Go to Supabase Dashboard
   - SQL Editor
   - Run the SQL commands above

3. **Enable Row Level Security (RLS)**
   - Enable RLS on all tables
   - Create appropriate policies

4. **Start the backend**
   ```bash
   cd linkora/backend
   npm run dev
   ```

5. **Test the API**
   - Server should run on http://localhost:5000
   - Use Postman or frontend to test endpoints
   - See API_DOCUMENTATION.md for all endpoints

## Features Implemented

✅ PHASE 1: Authentication (signup, login, logout, session)
✅ PHASE 2: Profile System (get, update, skills management)
✅ PHASE 3: Follow System (follow, unfollow, followers, following)
✅ PHASE 4: Posts & Feed (create posts, comments, global feed)
✅ PHASE 5: Events (create, apply, approve/reject)
✅ PHASE 6: Feedback & Reputation (submit feedback, auto-calculate reputation)
✅ PHASE 7: Compatibility Engine (intelligent matching algorithm)
✅ PHASE 8: Personalized Feed (ranked by relevance)
✅ PHASE 9: Community System (create, join, members)

## Architecture Highlights

- Clean separation: Controllers → Services → Database
- JWT authentication middleware
- Centralized Supabase client
- Service layer for complex logic (compatibility, feed ranking, reputation)
- RESTful API design
- No duplicate code or files

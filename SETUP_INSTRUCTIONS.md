# 🚀 Linkora Setup Instructions

## Prerequisites
- Node.js 18+ installed
- Supabase account
- Git installed

## Quick Setup

### 1. Clone the Repository
```bash
git clone https://github.com/yal786/Linkora.git
cd Linkora/linkora
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your Supabase credentials
```

**Backend .env file:**
```env
PORT=5000
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your Supabase credentials
```

**Frontend .env file:**
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_API_URL=http://localhost:5000/api
```

### 4. Database Setup

1. Go to Supabase SQL Editor
2. Run the SQL scripts in this order:
   - `CREATE_TABLES.sql` - Creates base tables
   - `INTELLIGENCE_UPGRADE.sql` - Adds intelligence features
   - `ADD_COMMUNITY_CHAT.sql` - Adds chat functionality
   - `ADD_POST_IMAGE_COLUMNS.sql` - Adds image support

### 5. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 6. Access the Application

Open your browser and go to: `http://localhost:5173`

## Features

- ✅ User authentication and profiles
- ✅ Intelligent feed ranking
- ✅ Community chat (real-time)
- ✅ Event recommendations
- ✅ Skill-based matching
- ✅ Reputation system
- ✅ Feedback system
- ✅ Image uploads

## Troubleshooting

If you encounter any issues, check:
1. All SQL scripts have been run in Supabase
2. Environment variables are correctly set
3. Both backend and frontend are running
4. Ports 5000 and 5173 are available

## Support

For issues, please create a GitHub issue at: https://github.com/yal786/Linkora/issues

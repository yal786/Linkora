# Linkora Backend API Documentation

Base URL: `http://localhost:5000/api`

## Authentication Endpoints

### POST /auth/signup
Create a new user account
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

### POST /auth/login
Login and get access token
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### POST /auth/logout
Logout current user

### GET /auth/session
Get current user session (Protected)

---

## Profile Endpoints

### GET /profile
Get current user profile (Protected)

### PUT /profile
Update current user profile (Protected)
```json
{
  "name": "John Doe",
  "bio": "Developer",
  "department": "Engineering"
}
```

### GET /user/:id
Get user profile by ID

---

## Skills Endpoints

### POST /profile/skills
Add skill to profile (Protected)
```json
{
  "skill_name": "JavaScript"
}
```

### DELETE /profile/skills/:skillId
Remove skill from profile (Protected)

### GET /profile/skills
Get current user skills (Protected)

### GET /user/:userId/skills
Get user skills by ID

---

## Follow System Endpoints

### POST /follow/:id
Follow a user (Protected)

### DELETE /unfollow/:id
Unfollow a user (Protected)

### GET /followers/:id
Get user followers

### GET /following/:id
Get users that user is following

---

## Posts & Feed Endpoints

### POST /posts
Create a new post (Protected)
```json
{
  "content": "Hello world!",
  "media_url": "https://example.com/image.jpg"
}
```

### GET /posts
Get all posts (global feed)

### POST /posts/:id/comment
Add comment to post (Protected)
```json
{
  "content": "Great post!"
}
```

### GET /posts/:id/comments
Get all comments for a post

### GET /feed/for-you
Get personalized feed (Protected)

---

## Events Endpoints

### POST /events
Create a new event (Protected)
```json
{
  "title": "Hackathon 2026",
  "description": "Join us for 48 hours of coding",
  "event_date": "2026-03-15T10:00:00Z",
  "location": "Tech Hub",
  "max_participants": 100
}
```

### GET /events
Get all events

### POST /events/:id/apply
Apply to an event (Protected)

### PATCH /events/:id/application/:userId
Update application status (Protected, Organizer only)
```json
{
  "status": "approved"
}
```

---

## Feedback & Reputation Endpoints

### POST /feedback
Submit feedback for a user (Protected)
```json
{
  "receiver_id": "user-uuid",
  "rating": 4.5,
  "comment": "Great collaborator!"
}
```

### GET /feedback/:userId
Get all feedback for a user

---

## Community Endpoints

### POST /community
Create a new community (Protected)
```json
{
  "name": "Web Developers",
  "description": "Community for web developers",
  "category": "Technology"
}
```

### POST /community/:id/join
Join a community (Protected)

### GET /community/:id/members
Get community members

### GET /communities
Get all communities

---

## Matching & Compatibility Endpoints

### GET /match/:userId
Get compatibility matches for a user

---

## Authentication

Protected endpoints require Bearer token in Authorization header:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

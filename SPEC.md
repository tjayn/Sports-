# Sports Arena - Full Stack Sports Website

## Project Overview
- **Project Name**: Sports Arena
- **Type**: Full-stack web application
- **Core Functionality**: A comprehensive sports platform featuring user authentication, sports news, team rankings, player statistics, and live score tracking
- **Target Users**: Sports enthusiasts, fans, and analysts

## Tech Stack
- **Frontend**: React 18 + Vite + React Router
- **Backend**: Node.js + Express.js
- **Database**: SQLite with better-sqlite3
- **Authentication**: JWT (JSON Web Tokens)
- **Styling**: Custom CSS with CSS Variables

## UI/UX Specification

### Color Palette
- Primary: `#1a1a2e` (Deep Navy)
- Secondary: `#16213e` (Dark Blue)
- Accent: `#e94560` (Vibrant Red)
- Success: `#00d9a5` (Teal Green)
- Warning: `#ffc107` (Amber)
- Text Primary: `#ffffff`
- Text Secondary: `#a0a0a0`
- Background: `#0f0f1a`
- Card Background: `#1e1e32`
- Border: `#2a2a4a`

### Typography
- Headings: 'Orbitron', sans-serif (futuristic sports feel)
- Body: 'Rajdhani', sans-serif (clean, readable)
- Font Sizes: 
  - H1: 2.5rem
  - H2: 2rem
  - H3: 1.5rem
  - Body: 1rem
  - Small: 0.875rem

### Layout Structure
- **Header**: Fixed navigation with logo, nav links, auth buttons
- **Hero Section**: Full-width banner with featured content
- **Content Grid**: Responsive card-based layout
- **Sidebar**: Stats and live scores (desktop only)
- **Footer**: Links, social media, copyright

### Responsive Breakpoints
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

### Components
1. **Navbar**: Responsive with hamburger menu on mobile
2. **Auth Modal**: Login/Register forms with validation
3. **News Cards**: Image, title, excerpt, date
4. **Team Cards**: Logo, name, stats
5. **Player Cards**: Photo, name, position, stats
6. **Live Score Banner**: Animated score updates
7. **Loading States**: Skeleton loaders
8. **Toast Notifications**: Success/Error messages

### Animations
- Page transitions: Fade in (0.3s)
- Card hover: Scale 1.02, shadow increase
- Button hover: Background shift, slight scale
- Score updates: Pulse animation
- Loading: Skeleton shimmer effect

## Features

### Authentication
- User registration with email/password
- Login with JWT token storage
- Password hashing with bcrypt
- Protected routes
- Auto-login on page refresh
- Logout functionality

### Sports Content
- **News Feed**: Latest sports news with categories
- **Teams Section**: Browse teams by league
- **Players Section**: Player profiles with stats
- **Live Scores**: Simulated live game scores
- **Standings**: League tables

### User Features
- Personalized dashboard
- Favorite teams (stored in database)
- Comment on news articles

## API Endpoints

### Auth
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### News
- `GET /api/news` - Get all news
- `GET /api/news/:id` - Get single news
- `GET /api/news/category/:category` - Get by category

### Teams
- `GET /api/teams` - Get all teams
- `GET /api/teams/:id` - Get single team with players

### Players
- `GET /api/players` - Get all players
- `GET /api/players/:id` - Get single player

### Live Scores
- `GET /api/scores` - Get live scores

### User
- `GET /api/user/favorites` - Get favorite teams
- `POST /api/user/favorites` - Add favorite team
- `DELETE /api/user/favorites/:id` - Remove favorite

## Database Schema

### Users
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Teams
```sql
CREATE TABLE teams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  league TEXT NOT NULL,
  city TEXT,
  logo TEXT,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  draws INTEGER DEFAULT 0
);
```

### Players
```sql
CREATE TABLE players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  team_id INTEGER,
  position TEXT,
  goals INTEGER DEFAULT 0,
  assists INTEGER DEFAULT 0,
  appearances INTEGER DEFAULT 0,
  photo TEXT,
  FOREIGN KEY (team_id) REFERENCES teams(id)
);
```

### News
```sql
CREATE TABLE news (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT,
  category TEXT,
  image TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Favorites
```sql
CREATE TABLE favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  team_id INTEGER,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (team_id) REFERENCES teams(id)
);
```

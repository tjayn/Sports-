const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'sports-arena-secret-key-2024';
const DB_FILE = path.join(__dirname, 'sports-arena.db');

// Middleware
app.use(cors());
app.use(express.json());

let db;

// Save database to file
function saveDB() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_FILE, buffer);
}

// Initialize database
async function initDB() {
  const SQL = await initSqlJs();
  
  // Try to load existing database file
  if (fs.existsSync(DB_FILE)) {
    const fileBuffer = fs.readFileSync(DB_FILE);
    db = new SQL.Database(fileBuffer);
    console.log('Loaded existing database');
  } else {
    db = new SQL.Database();
    console.log('Created new database');
  }
  
  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      league TEXT NOT NULL,
      city TEXT,
      logo TEXT,
      wins INTEGER DEFAULT 0,
      losses INTEGER DEFAULT 0,
      draws INTEGER DEFAULT 0
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      team_id INTEGER,
      position TEXT,
      goals INTEGER DEFAULT 0,
      assists INTEGER DEFAULT 0,
      appearances INTEGER DEFAULT 0,
      photo TEXT,
      FOREIGN KEY (team_id) REFERENCES teams(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      excerpt TEXT,
      content TEXT,
      category TEXT,
      image TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      team_id INTEGER,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (team_id) REFERENCES teams(id)
    )
  `);

  // Check if we need to seed
  const teamResult = db.exec('SELECT COUNT(*) as count FROM teams');
  const teamCount = teamResult[0]?.values[0][0] || 0;
  
  if (teamCount === 0) {
    // Seed teams
    const teams = [
      ['Manchester United', 'Premier League', 'Manchester', 'https://placehold.co/100x100/1a1a2e/e94560?text=MU', 18, 5, 3],
      ['Liverpool FC', 'Premier League', 'Liverpool', 'https://placehold.co/100x100/1a1a2e/c8102e?text=LIV', 20, 3, 3],
      ['Real Madrid', 'La Liga', 'Madrid', 'https://placehold.co/100x100/ffffff/00529f?text=RM', 22, 2, 2],
      ['Barcelona', 'La Liga', 'Barcelona', 'https://placehold.co/100x100/004d98/a50044?text=FCB', 19, 4, 3],
      ['Bayern Munich', 'Bundesliga', 'Munich', 'https://placehold.co/100x100/dc052d/0066b2?text=FCB', 21, 1, 4],
      ['PSG', 'Ligue 1', 'Paris', 'https://placehold.co/100x100/004170/da291c?text=PSG', 18, 3, 5],
      ['Juventus', 'Serie A', 'Turin', 'https://placehold.co/100x100/000000/000000?text=JUV', 17, 4, 5],
      ['Manchester City', 'Premier League', 'Manchester', 'https://placehold.co/100x100/6cabdd/1c2c5b?text=MC', 24, 1, 1],
    ];
    teams.forEach(team => {
      db.run('INSERT INTO teams (name, league, city, logo, wins, losses, draws) VALUES (?, ?, ?, ?, ?, ?, ?)', team);
    });

    // Seed players
    const players = [
      ['Marcus Rashford', 1, 'Forward', 25, 10, 35, 'https://placehold.co/80x80/1a1a2e/e94560?text=MR'],
      ['Erling Haaland', 8, 'Forward', 42, 12, 40, 'https://placehold.co/80x80/6cabdd/1c2c5b?text=EH'],
      ['Kylian Mbappé', 6, 'Forward', 38, 15, 38, 'https://placehold.co/80x80/004170/da291c?text=KM'],
      ['Vinícius Júnior', 3, 'Forward', 22, 16, 36, 'https://placehold.co/80x80/ffffff/00529f?text=VJ'],
      ['Robert Lewandowski', 4, 'Forward', 28, 8, 32, 'https://placehold.co/80x80/004d98/a50044?text=RL'],
      ['Harry Kane', 5, 'Forward', 35, 10, 38, 'https://placehold.co/80x80/dc052d/0066b2?text=HK'],
      ['Mohamed Salah', 2, 'Forward', 30, 12, 36, 'https://placehold.co/80x80/1a1a2e/c8102e?text=MS'],
      ['Jude Bellingham', 3, 'Midfielder', 20, 12, 35, 'https://placehold.co/80x80/ffffff/00529f?text=JB'],
    ];
    players.forEach(player => {
      db.run('INSERT INTO players (name, team_id, position, goals, assists, appearances, photo) VALUES (?, ?, ?, ?, ?, ?, ?)', player);
    });

    // Seed news
    const news = [
      ['Champions League Final Preview', 'The biggest match of the year is here. Two giants collide in what promises to be an epic finale.', 'The Champions League final is set to be one of the most anticipated matches in recent history. Both teams have shown incredible form throughout the tournament.', 'Football', 'https://placehold.co/600x300/1a1a2e/e94560?text=CL+Final'],
      ['Transfer Market Heats Up', 'Top clubs are preparing massive bids for the upcoming transfer window.', 'The summer transfer window is approaching and top European clubs are already planning their moves.', 'Transfer', 'https://placehold.co/600x300/1a1a2e/00d9a5?text=Transfer'],
      ['New Star Rises in La Liga', 'Young talent emerges as the next big thing in Spanish football.', 'A new star has emerged in La Liga, drawing comparisons to the legends of the game.', 'Football', 'https://placehold.co/600x300/1a1a2e/ffc107?text=New+Star'],
      ['Premier League Title Race Intensifies', 'The race for the Premier League title reaches its climax.', 'Multiple teams are still in contention for the Premier League title with just a few games remaining.', 'Football', 'https://placehold.co/600x300/1a1a2e/e94560?text=PL+Race'],
      ['Record-Breaking Season for Bundesliga', 'Goals are being scored at an unprecedented rate in Germany.', 'This season has seen more goals than any other in Bundesliga history.', 'Football', 'https://placehold.co/600x300/1a1a2e/00d9a5?text=Bundesliga'],
      ['World Cup Qualifiers Begin', 'Teams around the world begin their quest for World Cup qualification.', 'The road to the World Cup starts here as qualifying matches kick off across continents.', 'International', 'https://placehold.co/600x300/1a1a2e/ffc107?text=World+Cup'],
    ];
    news.forEach(n => {
      db.run('INSERT INTO news (title, excerpt, content, category, image) VALUES (?, ?, ?, ?, ?)', n);
    });
    
    // Save after seeding
    saveDB();
  }
  
  console.log('Database initialized (file-based)');
}

// Helper functions for SQL.js
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

function queryOne(sql, params = []) {
  const results = queryAll(sql, params);
  return results[0] || null;
}

function run(sql, params = []) {
  db.run(sql, params);
  const lastId = db.exec('SELECT last_insert_rowid()');
  // Save after every write
  saveDB();
  return { lastInsertRowid: lastId[0]?.values[0][0] };
}

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    const existingUser = queryOne('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = run('INSERT INTO users (email, password, name) VALUES (?, ?, ?)', [email, hashedPassword, name]);
    
    const token = jwt.sign({ id: result.lastInsertRowid, email, name }, JWT_SECRET, { expiresIn: '7d' });
    
    res.status(201).json({ token, user: { id: result.lastInsertRowid, email, name } });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = queryOne('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = queryOne('SELECT id, email, name, created_at FROM users WHERE id = ?', [req.user.id]);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json(user);
});

// News Routes
app.get('/api/news', (req, res) => {
  const news = queryAll('SELECT * FROM news ORDER BY created_at DESC');
  res.json(news);
});

app.get('/api/news/:id', (req, res) => {
  const news = queryOne('SELECT * FROM news WHERE id = ?', [req.params.id]);
  if (!news) {
    return res.status(404).json({ error: 'News not found' });
  }
  res.json(news);
});

app.get('/api/news/category/:category', (req, res) => {
  const news = queryAll('SELECT * FROM news WHERE category = ? ORDER BY created_at DESC', [req.params.category]);
  res.json(news);
});

// Teams Routes
app.get('/api/teams', (req, res) => {
  const teams = queryAll('SELECT * FROM teams');
  res.json(teams);
});

app.get('/api/teams/:id', (req, res) => {
  const team = queryOne('SELECT * FROM teams WHERE id = ?', [req.params.id]);
  if (!team) {
    return res.status(404).json({ error: 'Team not found' });
  }
  const players = queryAll('SELECT * FROM players WHERE team_id = ?', [req.params.id]);
  res.json({ ...team, players });
});

// Players Routes
app.get('/api/players', (req, res) => {
  const players = queryAll('SELECT players.*, teams.name as team_name FROM players LEFT JOIN teams ON players.team_id = teams.id');
  res.json(players);
});

app.get('/api/players/:id', (req, res) => {
  const player = queryOne('SELECT players.*, teams.name as team_name FROM players LEFT JOIN teams ON players.team_id = teams.id WHERE players.id = ?', [req.params.id]);
  if (!player) {
    return res.status(404).json({ error: 'Player not found' });
  }
  res.json(player);
});

// Live Scores Route
app.get('/api/scores', (req, res) => {
  const scores = [
    { id: 1, homeTeam: 'Manchester United', awayTeam: 'Liverpool FC', homeScore: 2, awayScore: 2, status: 'LIVE', minute: 67 },
    { id: 2, homeTeam: 'Real Madrid', awayTeam: 'Barcelona', homeScore: 1, awayScore: 0, status: 'HT', minute: '45+2' },
    { id: 3, homeTeam: 'Bayern Munich', awayTeam: 'PSG', homeScore: 3, awayScore: 1, status: 'FT', minute: 90 },
    { id: 4, homeTeam: 'Juventus', awayTeam: 'Manchester City', homeScore: 0, awayScore: 0, status: '20:00', minute: null },
  ];
  res.json(scores);
});

// Favorites Routes
app.get('/api/user/favorites', authenticateToken, (req, res) => {
  const favorites = queryAll('SELECT teams.* FROM favorites JOIN teams ON favorites.team_id = teams.id WHERE favorites.user_id = ?', [req.user.id]);
  res.json(favorites);
});

app.post('/api/user/favorites', authenticateToken, (req, res) => {
  const { teamId } = req.body;
  
  const existing = queryOne('SELECT id FROM favorites WHERE user_id = ? AND team_id = ?', [req.user.id, teamId]);
  if (existing) {
    return res.status(400).json({ error: 'Already in favorites' });
  }
  
  run('INSERT INTO favorites (user_id, team_id) VALUES (?, ?)', [req.user.id, teamId]);
  res.status(201).json({ message: 'Added to favorites' });
});

app.delete('/api/user/favorites/:id', authenticateToken, (req, res) => {
  run('DELETE FROM favorites WHERE user_id = ? AND team_id = ?', [req.user.id, req.params.id]);
  res.json({ message: 'Removed from favorites' });
});

// Start server
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Database file: ${DB_FILE}`);
  });
}).catch(console.error);

import { useState, useEffect, createContext, useContext } from 'react'
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom'

// Auth Context
const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)

// API Base URL
const API_URL = '/api'

// Navbar Component
function Navbar() {
  const { user, logout, openAuth } = useAuth()
  const location = useLocation()
  
  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/news', label: 'News' },
    { path: '/teams', label: 'Teams' },
    { path: '/players', label: 'Players' },
  ]
  
  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <div className="logo-icon">SA</div>
          <span className="logo-text">Sports Arena</span>
        </Link>
        
        <div className="nav-links">
          {navLinks.map(link => (
            <Link 
              key={link.path} 
              to={link.path} 
              className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
        
        <div className="nav-auth">
          {user ? (
            <div className="nav-user">
              <div className="user-avatar">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="user-name">{user.name}</span>
              <button className="btn btn-ghost" onClick={logout}>
                Logout
              </button>
            </div>
          ) : (
            <>
              <button className="btn btn-ghost" onClick={() => openAuth('login')}>
                Login
              </button>
              <button className="btn btn-primary" onClick={() => openAuth('register')}>
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

// Live Scores Bar
function LiveScores() {
  const [scores, setScores] = useState([])
  
  useEffect(() => {
    fetch(`${API_URL}/scores`)
      .then(res => res.json())
      .then(data => setScores(data))
      .catch(console.error)
  }, [])
  
  return (
    <div className="scores-section">
      <div className="scores-container">
        {scores.map(score => (
          <div key={score.id} className={`score-item ${score.status === 'LIVE' ? 'live' : ''}`}>
            <div className="score-teams">
              <div className="score-team">
                <img src={`https://placehold.co/30x30/1a1a2e/e94560?text=${score.homeTeam.charAt(0)}`} alt="" className="score-team-logo" />
                <span className="score-team-name">{score.homeTeam}</span>
              </div>
              <div className="score-team">
                <img src={`https://placehold.co/30x30/1a1a2e/e94560?text=${score.awayTeam.charAt(0)}`} alt="" className="score-team-logo" />
                <span className="score-team-name">{score.awayTeam}</span>
              </div>
            </div>
            <div className="score-main">
              <span className="score-result">
                {score.homeScore} - {score.awayScore}
              </span>
              <span className={`score-status ${score.status.toLowerCase()}`}>
                {score.status === 'LIVE' ? `${score.minute}'` : score.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Auth Modal
function AuthModal() {
  const { authModal, closeAuth, login, register, authError } = useAuth()
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({ email: '', password: '', name: '' })
  const [loading, setLoading] = useState(false)
  
  useEffect(() => {
    if (authModal === 'login') setIsLogin(true)
    if (authModal === 'register') setIsLogin(false)
  }, [authModal])
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    if (isLogin) {
      await login(formData.email, formData.password)
    } else {
      await register(formData.name, formData.email, formData.password)
    }
    setLoading(false)
  }
  
  if (!authModal) return null
  
  return (
    <div className="modal-overlay" onClick={closeAuth}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isLogin ? 'Welcome Back' : 'Join Sports Arena'}</h2>
          <p>{isLogin ? 'Sign in to access your account' : 'Create your account today'}</p>
        </div>
        
        <div className="modal-tabs">
          <button 
            className={`modal-tab ${isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(true)}
          >
            Login
          </button>
          <button 
            className={`modal-tab ${!isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(false)}
          >
            Register
          </button>
        </div>
        
        <form className="modal-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                placeholder="Enter your name"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>
          )}
          <div className="form-group">
            <label>Email</label>
            <input 
              type="email" 
              placeholder="Enter your email"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              placeholder="Enter your password"
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
              required
            />
          </div>
          
          {authError && <div className="form-error">{authError}</div>}
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}

// Toast Component
function Toast() {
  const { toast, hideToast } = useAuth()
  
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(hideToast, 3000)
      return () => clearTimeout(timer)
    }
  }, [toast])
  
  if (!toast) return null
  
  return (
    <div className={`toast ${toast.type}`} onClick={hideToast}>
      {toast.message}
    </div>
  )
}

// Home Page
function HomePage() {
  const [news, setNews] = useState([])
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/news`).then(r => r.json()),
      fetch(`${API_URL}/teams`).then(r => r.json())
    ]).then(([newsData, teamsData]) => {
      setNews(newsData.slice(0, 3))
      setTeams(teamsData.slice(0, 4))
      setLoading(false)
    }).catch(console.error)
  }, [])
  
  return (
    <>
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="hero-pattern"></div>
        <div className="hero-content">
          <div className="hero-text">
            <h1>Your Gateway to <span>Sports Excellence</span></h1>
            <p>Stay updated with the latest news, live scores, team stats, and player performances from around the world.</p>
            <div className="hero-buttons">
              <Link to="/news" className="btn btn-primary">Explore News</Link>
              <Link to="/teams" className="btn btn-secondary">View Teams</Link>
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number">500+</div>
                <div className="stat-label">Players</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">50+</div>
                <div className="stat-label">Teams</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">10K+</div>
                <div className="stat-label">Fans</div>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-card">
              <div className="hero-live">
                <span className="live-dot"></span>
                <span className="live-text">Live Match</span>
              </div>
              <div className="hero-match">
                <div className="team">
                  <img src="https://placehold.co/60x60/1a1a2e/e94560?text=MU" alt="" className="team-logo" />
                  <span className="team-name">Man United</span>
                </div>
                <div className="match-score">
                  <span className="score">2 - 2</span>
                  <span className="match-time">67'</span>
                </div>
                <div className="team">
                  <img src="https://placehold.co/60x60/1a1a2e/c8102e?text=LIV" alt="" className="team-logo" />
                  <span className="team-name">Liverpool</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <LiveScores />
      
      <section className="section">
        <div className="section-header">
          <h2>Latest News</h2>
          <p>Stay updated with the latest sports news from around the world</p>
        </div>
        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : (
          <div className="card-grid">
            {news.map(item => (
              <Link to={`/news/${item.id}`} key={item.id} className="news-card">
                <img src={item.image} alt="" className="news-image" />
                <div className="news-content">
                  <span className="news-category">{item.category}</span>
                  <h3 className="news-title">{item.title}</h3>
                  <p className="news-excerpt">{item.excerpt}</p>
                  <span className="news-date">{new Date(item.created_at).toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
      
      <section className="section">
        <div className="section-header">
          <h2>Top Teams</h2>
          <p>Explore the best teams from major leagues worldwide</p>
        </div>
        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : (
          <div className="card-grid">
            {teams.map(team => (
              <Link to={`/teams/${team.id}`} key={team.id} className="team-card">
                <img src={team.logo} alt="" className="team-logo-large" />
                <h3>{team.name}</h3>
                <span className="team-league">{team.league}</span>
                <div className="team-stats">
                  <div className="team-stat">
                    <div className="team-stat-value">{team.wins}</div>
                    <div className="team-stat-label">Wins</div>
                  </div>
                  <div className="team-stat">
                    <div className="team-stat-value">{team.draws}</div>
                    <div className="team-stat-label">Draws</div>
                  </div>
                  <div className="team-stat">
                    <div className="team-stat-value">{team.losses}</div>
                    <div className="team-stat-label">Losses</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  )
}

// News Page
function NewsPage() {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    fetch(`${API_URL}/news`)
      .then(r => r.json())
      .then(data => {
        setNews(data)
        setLoading(false)
      })
      .catch(console.error)
  }, [])
  
  return (
    <div className="page">
      <div className="page-header">
        <h1>Sports News</h1>
        <p>Stay updated with the latest news from the world of sports</p>
      </div>
      <div className="section">
        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : (
          <div className="card-grid">
            {news.map(item => (
              <Link to={`/news/${item.id}`} key={item.id} className="news-card">
                <img src={item.image} alt="" className="news-image" />
                <div className="news-content">
                  <span className="news-category">{item.category}</span>
                  <h3 className="news-title">{item.title}</h3>
                  <p className="news-excerpt">{item.excerpt}</p>
                  <span className="news-date">{new Date(item.created_at).toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// News Detail Page
function NewsDetailPage() {
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const location = useLocation()
  const id = location.pathname.split('/').pop()
  
  useEffect(() => {
    fetch(`${API_URL}/news/${id}`)
      .then(r => r.json())
      .then(data => {
        setItem(data)
        setLoading(false)
      })
      .catch(console.error)
  }, [id])
  
  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>
  if (!item) return <div className="page"><div className="section"><p>News not found</p></div></div>
  
  return (
    <div className="page">
      <div className="detail-section">
        <Link to="/news" className="back-btn">← Back to News</Link>
        <img src={item.image} alt="" className="detail-image" />
        <div className="detail-content">
          <div className="detail-meta">
            <span className="detail-category">{item.category}</span>
            <span className="detail-date">{new Date(item.created_at).toLocaleDateString()}</span>
          </div>
          <h1 className="detail-title">{item.title}</h1>
          <p className="detail-text">{item.content}</p>
        </div>
      </div>
    </div>
  )
}

// Teams Page
function TeamsPage() {
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const { user, showToast } = useAuth()
  const [favorites, setFavorites] = useState([])
  
  useEffect(() => {
    fetch(`${API_URL}/teams`)
      .then(r => r.json())
      .then(data => {
        setTeams(data)
        setLoading(false)
      })
      .catch(console.error)
    
    if (user) {
      fetch(`${API_URL}/user/favorites`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
        .then(r => r.json())
        .then(data => setFavorites(data.map(f => f.id)))
        .catch(console.error)
    }
  }, [user])
  
  const toggleFavorite = async (teamId) => {
    if (!user) {
      showToast('Please login to add favorites', 'error')
      return
    }
    
    const isFav = favorites.includes(teamId)
    const token = localStorage.getItem('token')
    
    try {
      if (isFav) {
        await fetch(`${API_URL}/user/favorites/${teamId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        })
        setFavorites(favorites.filter(f => f !== teamId))
        showToast('Removed from favorites', 'success')
      } else {
        await fetch(`${API_URL}/user/favorites`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}` 
          },
          body: JSON.stringify({ teamId })
        })
        setFavorites([...favorites, teamId])
        showToast('Added to favorites', 'success')
      }
    } catch (err) {
      showToast('Action failed', 'error')
    }
  }
  
  return (
    <div className="page">
      <div className="page-header">
        <h1>Teams</h1>
        <p>Explore teams from major leagues worldwide</p>
      </div>
      <div className="section">
        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : (
          <div className="card-grid">
            {teams.map(team => (
              <div key={team.id} className="team-card" style={{ position: 'relative' }}>
                <button 
                  className={`favorite-btn ${favorites.includes(team.id) ? 'active' : ''}`}
                  onClick={() => toggleFavorite(team.id)}
                >
                  {favorites.includes(team.id) ? '★' : '☆'}
                </button>
                <Link to={`/teams/${team.id}`}>
                  <img src={team.logo} alt="" className="team-logo-large" />
                  <h3>{team.name}</h3>
                  <span className="team-league">{team.league}</span>
                  <div className="team-stats">
                    <div className="team-stat">
                      <div className="team-stat-value">{team.wins}</div>
                      <div className="team-stat-label">W</div>
                    </div>
                    <div className="team-stat">
                      <div className="team-stat-value">{team.draws}</div>
                      <div className="team-stat-label">D</div>
                    </div>
                    <div className="team-stat">
                      <div className="team-stat-value">{team.losses}</div>
                      <div className="team-stat-label">L</div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Team Detail Page
function TeamDetailPage() {
  const [team, setTeam] = useState(null)
  const [loading, setLoading] = useState(true)
  const location = useLocation()
  const id = location.pathname.split('/').pop()
  
  useEffect(() => {
    fetch(`${API_URL}/teams/${id}`)
      .then(r => r.json())
      .then(data => {
        setTeam(data)
        setLoading(false)
      })
      .catch(console.error)
  }, [id])
  
  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>
  if (!team) return <div className="page"><div className="section"><p>Team not found</p></div></div>
  
  return (
    <div className="page">
      <div className="detail-section">
        <Link to="/teams" className="back-btn">← Back to Teams</Link>
        <div className="detail-content" style={{ textAlign: 'center' }}>
          <img src={team.logo} alt="" style={{ width: 150, height: 150, borderRadius: 20, marginBottom: '1.5rem' }} />
          <h1 className="detail-title">{team.name}</h1>
          <p style={{ color: 'var(--accent)', fontWeight: 600, marginBottom: '1rem' }}>{team.league}</p>
          {team.city && <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>{team.city}</p>}
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', marginBottom: '2rem' }}>
            <div className="team-stat">
              <div className="team-stat-value">{team.wins}</div>
              <div className="team-stat-label">Wins</div>
            </div>
            <div className="team-stat">
              <div className="team-stat-value">{team.draws}</div>
              <div className="team-stat-label">Draws</div>
            </div>
            <div className="team-stat">
              <div className="team-stat-value">{team.losses}</div>
              <div className="team-stat-label">Losses</div>
            </div>
          </div>
          
          {team.players && team.players.length > 0 && (
            <>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Squad</h2>
              <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
                {team.players.map(player => (
                  <Link to={`/players/${player.id}`} key={player.id} className="player-card">
                    <img src={player.photo} alt="" className="player-photo" />
                    <h3 className="player-name">{player.name}</h3>
                    <span className="player-position">{player.position}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Players Page
function PlayersPage() {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    fetch(`${API_URL}/players`)
      .then(r => r.json())
      .then(data => {
        setPlayers(data)
        setLoading(false)
      })
      .catch(console.error)
  }, [])
  
  return (
    <div className="page">
      <div className="page-header">
        <h1>Players</h1>
        <p>Explore top players from around the world</p>
      </div>
      <div className="section">
        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : (
          <div className="card-grid">
            {players.map(player => (
              <Link to={`/players/${player.id}`} key={player.id} className="player-card">
                <img src={player.photo} alt="" className="player-photo" />
                <h3 className="player-name">{player.name}</h3>
                <span className="player-position">{player.position}</span>
                <span className="player-team">{player.team_name}</span>
                <div className="player-stats">
                  <div className="player-stat">
                    <div className="player-stat-value">{player.goals}</div>
                    <div className="player-stat-label">Goals</div>
                  </div>
                  <div className="player-stat">
                    <div className="player-stat-value">{player.assists}</div>
                    <div className="player-stat-label">Assists</div>
                  </div>
                  <div className="player-stat">
                    <div className="player-stat-value">{player.appearances}</div>
                    <div className="player-stat-label">Apps</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Player Detail Page
function PlayerDetailPage() {
  const [player, setPlayer] = useState(null)
  const [loading, setLoading] = useState(true)
  const location = useLocation()
  const id = location.pathname.split('/').pop()
  
  useEffect(() => {
    fetch(`${API_URL}/players/${id}`)
      .then(r => r.json())
      .then(data => {
        setPlayer(data)
        setLoading(false)
      })
      .catch(console.error)
  }, [id])
  
  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>
  if (!player) return <div className="page"><div className="section"><p>Player not found</p></div></div>
  
  return (
    <div className="page">
      <div className="detail-section">
        <Link to="/players" className="back-btn">← Back to Players</Link>
        <div className="detail-content" style={{ textAlign: 'center' }}>
          <img src={player.photo} alt="" style={{ width: 180, height: 180, borderRadius: '50%', marginBottom: '1.5rem', border: '4px solid var(--border)' }} />
          <h1 className="detail-title">{player.name}</h1>
          <p style={{ color: 'var(--accent)', fontWeight: 600, marginBottom: '0.5rem' }}>{player.position}</p>
          {player.team_name && <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>{player.team_name}</p>}
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
            <div className="player-stat">
              <div className="player-stat-value" style={{ fontSize: '2.5rem' }}>{player.goals}</div>
              <div className="player-stat-label">Goals</div>
            </div>
            <div className="player-stat">
              <div className="player-stat-value" style={{ fontSize: '2.5rem' }}>{player.assists}</div>
              <div className="player-stat-label">Assists</div>
            </div>
            <div className="player-stat">
              <div className="player-stat-value" style={{ fontSize: '2.5rem' }}>{player.appearances}</div>
              <div className="player-stat-label">Appearances</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Footer Component
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <div className="nav-logo">
            <div className="logo-icon">SA</div>
            <span className="logo-text">Sports Arena</span>
          </div>
          <p>Your ultimate destination for sports news, live scores, team information, and player statistics.</p>
        </div>
        <div className="footer-section">
          <h4>Quick Links</h4>
          <div className="footer-links">
            <Link to="/news">News</Link>
            <Link to="/teams">Teams</Link>
            <Link to="/players">Players</Link>
          </div>
        </div>
        <div className="footer-section">
          <h4>Leagues</h4>
          <div className="footer-links">
            <a href="#">Premier League</a>
            <a href="#">La Liga</a>
            <a href="#">Bundesliga</a>
            <a href="#">Serie A</a>
          </div>
        </div>
        <div className="footer-section">
          <h4>Contact</h4>
          <div className="footer-links">
            <a href="#">About Us</a>
            <a href="#">Support</a>
            <a href="#">Privacy Policy</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        © 2025 Sports Arena. All rights reserved.
      </div>
    </footer>
  )
}

// Main App Component
export default function App() {
  const [user, setUser] = useState(null)
  const [authModal, setAuthModal] = useState(null)
  const [authError, setAuthError] = useState(null)
  const [toast, setToast] = useState(null)
  
  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(r => r.json())
        .then(data => {
          if (data.id) {
            setUser(data)
          } else {
            localStorage.removeItem('token')
          }
        })
        .catch(() => localStorage.removeItem('token'))
    }
  }, [])
  
  const openAuth = (type) => {
    setAuthModal(type)
    setAuthError(null)
  }
  
  const closeAuth = () => {
    setAuthModal(null)
    setAuthError(null)
  }
  
  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      
      if (res.ok) {
        localStorage.setItem('token', data.token)
        setUser(data.user)
        closeAuth()
        showToast('Welcome back!', 'success')
      } else {
        setAuthError(data.error)
      }
    } catch (err) {
      setAuthError('Login failed. Please try again.')
    }
  }
  
  const register = async (name, email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      })
      const data = await res.json()
      
      if (res.ok) {
        localStorage.setItem('token', data.token)
        setUser(data.user)
        closeAuth()
        showToast('Account created successfully!', 'success')
      } else {
        setAuthError(data.error)
      }
    } catch (err) {
      setAuthError('Registration failed. Please try again.')
    }
  }
  
  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    showToast('Logged out successfully', 'success')
  }
  
  const showToast = (message, type) => {
    setToast({ message, type })
  }
  
  const hideToast = () => {
    setToast(null)
  }
  
  const authValue = {
    user,
    openAuth,
    closeAuth,
    login,
    register,
    logout,
    authError,
    authModal,
    toast,
    showToast,
    hideToast
  }
  
  return (
    <AuthContext.Provider value={authValue}>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:id" element={<NewsDetailPage />} />
        <Route path="/teams" element={<TeamsPage />} />
        <Route path="/teams/:id" element={<TeamDetailPage />} />
        <Route path="/players" element={<PlayersPage />} />
        <Route path="/players/:id" element={<PlayerDetailPage />} />
      </Routes>
      <Footer />
      <AuthModal />
      <Toast />
    </AuthContext.Provider>
  )
}

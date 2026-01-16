// App.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';
const ACCESS_TOKEN_STORAGE_KEY = 'accessToken';

const api = axios.create({ baseURL: API_BASE_URL });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function App() {
  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginMessage, setLoginMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Original app state
  const [count, setCount] = useState(0);
  const [name, setName] = useState('User');

  // 🔵 SIMPLE API CALL FOR LOGIN
  const handleLogin = async () => {
    if (!username || !password) {
      setLoginMessage('Please enter both username and password');
      return;
    }

    setLoading(true);
    setLoginMessage('');

    try {
      const response = await api.post('/auth/login', { username, password });
      const accessToken = response?.data?.accessToken;
      if (!accessToken) {
        throw new Error('Missing access token');
      }

      localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
      localStorage.setItem('isLoggedIn', 'true');
      setIsLoggedIn(true);
      setLoginMessage('Login successful!');
    } catch (err) {
      if (err?.response?.status === 401) {
        setLoginMessage('Invalid credentials (try: demo/password)');
      } else {
        setLoginMessage('Login failed (backend not reachable at http://localhost:4000)');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
    setPassword('');
    localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    localStorage.removeItem('isLoggedIn');
  };

  // 🔵 CHECK IF USER WAS ALREADY LOGGED IN (on page load)
  useEffect(() => {
    const token = localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    if (!token) return;

    api
      .get('/me')
      .then((response) => {
        const apiUsername = response?.data?.user?.username;
        setIsLoggedIn(true);
        setUsername(apiUsername || 'demo');
      })
      .catch(() => {
        localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
        localStorage.removeItem('isLoggedIn');
      });
  }, []);

  // Original useEffect for counter
  useEffect(() => {
    console.log('Component rendered! Count is:', count);
    document.title = `Count: ${count} | My React App`;
    
    if (count === 5) {
      console.log('🎉 You reached 5!');
    }
    if (count === 10) {
      console.log('🔥 Amazing! You reached 10!');
    }
    
    return () => {
      console.log('Cleanup before next render');
    };
  }, [count]);

  const handleIncrement = () => {
    setCount(count + 1);
  };

  const handleDecrement = () => {
    setCount(count - 1);
  };

  const handleNameChange = (e) => {
    setName(e.target.value);
  };

  const handleReset = () => {
    setCount(0);
    setName('User');
  };

  // 🔵 SHOW LOGIN SCREEN IF NOT LOGGED IN
  if (!isLoggedIn) {
    return (
      <div style={styles.loginContainer}>
        <div style={styles.loginCard}>
          <h2>🔐 Simple Login</h2>
          <p style={styles.loginNote}>Try: username = "demo", password = "password"</p>
          
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={styles.loginInput}
          />
          
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.loginInput}
          />
          
          <button 
            onClick={handleLogin} 
            style={styles.loginButton}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
          
          {loginMessage && (
            <div style={loginMessage.includes('successful') ? styles.successMessage : styles.errorMessage}>
              {loginMessage}
            </div>
          )}
          
          <div style={styles.apiExplanation}>
            <h4>📡 What's happening:</h4>
            <ol style={styles.list}>
              <li>You enter username & password</li>
              <li>App sends them to a "server" (simulated)</li>
              <li>Server checks if they're correct</li>
              <li>If correct → Shows main app</li>
              <li>If wrong → Shows error message</li>
            </ol>
            <p><small>Note: This is a simulation. In real apps, passwords go to secure servers.</small></p>
          </div>
        </div>
      </div>
    );
  }

  // 🔵 MAIN APP (SHOWS AFTER LOGIN)
  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.authHeader}>
          <h1>Simple React App</h1>
          <button onClick={handleLogout} style={styles.logoutButton}>
            Logout ({username})
          </button>
        </div>
        <p>A simple react app with authentication</p>
      </header>
      
      <main style={styles.main}>
        <div style={styles.card}>
          <h2>Hello, {name}! 👋</h2>
          <input
            type="text"
            value={name}
            onChange={handleNameChange}
            placeholder="Enter your name"
            style={styles.input}
          />
        </div>

        <div style={styles.card}>
          <h2>Counter: {count}</h2>
          <p style={styles.effectNote}>
            ⚡ useEffect is watching this counter!<br/>
            Check browser console and tab title.
          </p>
          
          <div style={styles.buttonGroup}>
            <button 
              onClick={handleDecrement}
              style={styles.button}
              disabled={count <= 0}
            >
              Decrease
            </button>
            <button 
              onClick={handleIncrement}
              style={{...styles.button, ...styles.primaryButton}}
            >
              Increase
            </button>
          </div>
          
          <button 
            onClick={handleReset}
            style={styles.resetButton}
          >
            Reset
          </button>
        </div>

        <div style={styles.explanation}>
          <h3>How Authentication Works:</h3>
          <ul style={styles.list}>
            <li><strong>Login Form</strong> → Enter username/password</li>
            <li><strong>API Call</strong> → App checks with "server"</li>
            <li><strong>LocalStorage</strong> → Remembers your login</li>
            <li><strong>Protected Content</strong> → Only shown after login</li>
          </ul>
          
          <div style={styles.codeBlock}>
            <pre>
{`// SIMPLE API CALL EXAMPLE:
const handleLogin = async () => {
  // 1. App sends data to server
  // 2. Server checks credentials
  // 3. Server says "yes" or "no"
  // 4. App shows content or error
};`}
            </pre>
          </div>
        </div>
      </main>

      <footer style={styles.footer}>
        <p>⚛️ React Auth Demo | Logged in as: {username}</p>
      </footer>
    </div>
  );
}

// Inline styles (added new styles for login)
const styles = {
  // ... (keep all existing styles from original) ...
  container: {
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    padding: '20px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
    color: '#333',
  },
  authHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  main: {
    maxWidth: '600px',
    margin: '0 auto',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  effectNote: {
    backgroundColor: '#e7f3ff',
    padding: '10px',
    borderRadius: '6px',
    fontSize: '14px',
    color: '#0056b3',
    margin: '10px 0',
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
    margin: '20px 0',
  },
  button: {
    flex: 1,
    padding: '12px',
    fontSize: '16px',
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#e9ecef',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  primaryButton: {
    backgroundColor: '#007bff',
    color: 'white',
  },
  resetButton: {
    width: '100%',
    padding: '10px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    marginTop: '10px',
  },
  input: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    marginTop: '10px',
    boxSizing: 'border-box',
  },
  explanation: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  list: {
    lineHeight: '1.8',
    color: '#555',
    paddingLeft: '20px',
  },
  codeBlock: {
    backgroundColor: '#f5f5f5',
    padding: '15px',
    borderRadius: '8px',
    marginTop: '15px',
    fontFamily: 'monospace',
    fontSize: '14px',
    overflowX: 'auto',
  },
  footer: {
    textAlign: 'center',
    marginTop: '40px',
    color: '#666',
    fontSize: '14px',
  },
  // 🔵 NEW STYLES FOR LOGIN
  loginContainer: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    padding: '20px',
  },
  loginCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '30px',
    width: '100%',
    maxWidth: '400px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  },
  loginNote: {
    backgroundColor: '#fff3cd',
    padding: '10px',
    borderRadius: '6px',
    fontSize: '14px',
    color: '#856404',
    marginBottom: '20px',
  },
  loginInput: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    marginBottom: '15px',
    boxSizing: 'border-box',
  },
  loginButton: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    marginBottom: '15px',
  },
  successMessage: {
    backgroundColor: '#d4edda',
    color: '#155724',
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '15px',
  },
  errorMessage: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '15px',
  },
  apiExplanation: {
    marginTop: '20px',
    padding: '15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    fontSize: '14px',
  },
};

export default App;

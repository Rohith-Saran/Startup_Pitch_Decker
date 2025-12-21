import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [view, setView] = useState('upload');
  const [decks, setDecks] = useState([]);
  const [result, setResult] = useState(null);
  
  const [formData, setFormData] = useState({
    companyName: '',
    founderName: '',
    email: ''
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (view === 'dashboard') {
      fetchDecks();
    }
  }, [view]);

  const fetchDecks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/decks');
      setDecks(res.data);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append('file', file);
    data.append('companyName', formData.companyName);
    data.append('founderName', formData.founderName);
    data.append('email', formData.email);

    try {
      const res = await axios.post('http://localhost:5000/api/upload', data);
      setResult(res.data.data);
      setView('result');
      setFormData({ companyName: '', founderName: '', email: '' });
      setFile(null);
    } catch (err) {
      alert('Error: ' + err.message);
    }
    setLoading(false);
  };

  return (
    <div className="app">
      <header>
        <h1>🚀 Pitch Deck Analyzer</h1>
        <p>AI-Powered Analysis for Startup Success</p>
        <nav>
          <button 
            className={view === 'upload' ? 'active' : ''}
            onClick={() => setView('upload')}
          >
            Upload Deck
          </button>
          <button 
            className={view === 'dashboard' ? 'active' : ''}
            onClick={() => setView('dashboard')}
          >
            Dashboard
          </button>
        </nav>
      </header>

      <main>
        {view === 'upload' && (
          <div className="card">
            <h2>Upload Your Pitch Deck</h2>
            <p className="subtitle">Get instant AI-powered feedback</p>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Company Name *</label>
                <input
                  type="text"
                  placeholder="Enter company name"
                  value={formData.companyName}
                  onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Founder Name *</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={formData.founderName}
                  onChange={(e) => setFormData({...formData, founderName: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Upload Pitch Deck *</label>
                <input
                  type="file"
                  accept=".pdf,.ppt,.pptx"
                  onChange={(e) => setFile(e.target.files[0])}
                  required
                />
                {file && <p className="file-name">Selected: {file.name}</p>}
              </div>

              <button type="submit" disabled={loading} className="submit-btn">
                {loading ? '⏳ Analyzing...' : '🚀 Analyze Pitch Deck'}
              </button>
            </form>

            <div className="features">
              <h3>What You'll Get:</h3>
              <ul>
                <li>✅ Overall score out of 100</li>
                <li>✅ Detailed feedback</li>
                <li>✅ Investment readiness assessment</li>
              </ul>
            </div>
          </div>
        )}

        {view === 'result' && result && (
          <div className="card">
            <h2>✨ Analysis Complete!</h2>
            
            <div className="result">
              <div className="score-circle">
                <span className="score">{result.score}</span>
                <span className="label">/100</span>
              </div>
              
              <div className="info">
                <h3>{result.companyName}</h3>
                <p><strong>Founder:</strong> {result.founderName}</p>
                <p><strong>Email:</strong> {result.email}</p>
                <p><strong>File:</strong> {result.fileName}</p>
              </div>
            </div>

            <div className="feedback">
              <h3>📊 Feedback</h3>
              <p>{result.feedback}</p>
            </div>

            <div className="actions">
              <button onClick={() => setView('upload')} className="btn-primary">
                Analyze Another Deck
              </button>
              <button onClick={() => setView('dashboard')} className="btn-secondary">
                View Dashboard
              </button>
            </div>
          </div>
        )}

        {view === 'dashboard' && (
          <div className="card">
            <h2>📊 All Submissions</h2>
            <p className="subtitle">View all analyzed pitch decks</p>

            {decks.length === 0 ? (
              <p className="empty-state">No submissions yet!</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Founder</th>
                      <th>Score</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {decks.map(deck => (
                      <tr key={deck._id}>
                        <td>{deck.companyName}</td>
                        <td>{deck.founderName}</td>
                        <td><span className="badge">{deck.score}/100</span></td>
                        <td>{new Date(deck.date).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="stats">
              <div className="stat-card">
                <h4>Total Submissions</h4>
                <p className="stat-value">{decks.length}</p>
              </div>
              <div className="stat-card">
                <h4>Average Score</h4>
                <p className="stat-value">
                  {decks.length > 0 
                    ? Math.round(decks.reduce((sum, d) => sum + d.score, 0) / decks.length)
                    : 0}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer>
        <p> &copy; 2025 Pitch Deck Analyzer | Built with MERN Stack</p>
      </footer>
    </div>
  );
}


export default App;
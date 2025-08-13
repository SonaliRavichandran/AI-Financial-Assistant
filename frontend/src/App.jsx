import React, { useState, useRef } from 'react';
import axios from 'axios';
import html2canvas from 'html2canvas';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend, ResponsiveContainer,
} from 'recharts';

const COLORS = ['#00C49F', '#FFBB28', '#FF8042', '#A28FD0', '#FF6666', '#0088FE'];

function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(false);

  const barRef = useRef(null);
  const pieRef = useRef(null);

  const API_URL = 'http://127.0.0.1:5000';

  const toggleTheme = () => setDarkMode(!darkMode);

  const register = async () => {
    setError('');
    try {
      const res = await axios.post(`${API_URL}/auth/register`, { username, password });
      alert(res.data.message);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  const login = async () => {
    setError('');
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { username, password });
      setToken(res.data.access_token);
      localStorage.setItem('token', res.data.access_token);
      alert('Logged in!');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  const uploadFile = async () => {
    if (!file) {
      alert('Please select a CSV file');
      return;
    }

    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await axios.post(`${API_URL}/api/analyze`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      setAnalysis(res.data);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.error || 'Failed to analyze file');
    }
  };

  const logout = () => {
    setToken('');
    localStorage.removeItem('token');
    setAnalysis(null);
  };

  const exportChart = async (ref, filename) => {
    if (!ref.current) return;
    const canvas = await html2canvas(ref.current);
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const outerStyle = {
    backgroundColor: darkMode ? '#121212' : '#f0f0f0',
    color: darkMode ? '#f5f5f5' : '#000',
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif',
    justifyContent: 'center',
    alignItems: 'center',
    overflowY: 'auto',
    padding: 20,
  };

  const contentStyle = {
    width: '100%',
    maxWidth: 800,
    backgroundColor: darkMode ? '#1e1e1e' : '#ffffff',
    
    padding: '30px',
    borderRadius: '10px',
    boxShadow: darkMode
      ? '0 0 10px rgba(255, 255, 255, 0.1)'
      : '0 0 10px rgba(0, 0, 0, 0.1)',
  };

  return (
    <div style={outerStyle}>
      <div style={contentStyle}>
        <button onClick={toggleTheme} style={{ float: 'right', marginBottom: 10 }}>
          {darkMode ? '🌞 Light Mode' : '🌙 Dark Mode'}
        </button>

        {!token ? (
          <>
            <h2>Register / Login</h2>
            <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} /><br />
            <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} /><br />
            <button onClick={register}>Register</button>
            <button onClick={login} style={{ marginLeft: 10 }}>Login</button>
            {error && <p style={{ color: 'red' }}>{error}</p>}
          </>
        ) : (
          <>
            <h2>Upload CSV for Analysis</h2>
            <input type="file" accept=".csv" onChange={e => setFile(e.target.files[0])} /><br />
            <button onClick={uploadFile}>Analyze</button>
            <button onClick={logout} style={{ marginLeft: 10 }}>Logout</button>
            {error && <p style={{ color: 'red' }}>{error}</p>}

            {analysis && (
              <div style={{ marginTop: 30 }}>
                <h3>📊 Analysis Result</h3>
                <p><strong>Predicted This Month:</strong> ${analysis.predicted_this_month.toFixed(2)}</p>
                <p><strong>Predicted Next Week:</strong> ${analysis.predicted_next_week.toFixed(2)}</p>

                <h4>📌 Unusual Expenses</h4>
                <table border="1" cellPadding="6">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Description</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.unusual_expenses.map((item, index) => (
                      <tr key={index}>
                        <td>{item.date}</td>
                        <td>{item.description}</td>
                        <td>${item.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <h4>💡 Budget Suggestions</h4>
                <table border="1" cellPadding="6">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Suggested Budget</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.budget_suggestions.map((item, index) => (
                      <tr key={index}>
                        <td>{item.category}</td>
                        <td>${item.suggested_budget.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <h4>📅 Monthly Expenses</h4>
                <div ref={barRef}>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analysis.monthly_expense_summary}>
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="amount" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <button onClick={() => exportChart(barRef, 'monthly-expense-bar')}>📥 Export Bar Chart</button>

                <h4>📂 Category Spending</h4>
                <div ref={pieRef}>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analysis.summary_by_category}
                        dataKey="amount"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label
                      >
                        {analysis.summary_by_category.map((_, index) => (
                          <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <button onClick={() => exportChart(pieRef, 'category-spending-pie')}>📥 Export Pie Chart</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;

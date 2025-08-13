import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';

export default function Profile() {
  const { token, logout } = useContext(AuthContext);
  const [username, setUsername] = useState(null);

  useEffect(() => {
    if (!token) return;

    axios.get('http://127.0.0.1:5000/profile', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setUsername(res.data.username))
    .catch(() => logout());
  }, [token, logout]);

  if (!token) return <p>Please log in.</p>;

  return (
    <div className="mb-6">
      <h2 className="text-2xl font-semibold mb-2">Welcome, {username}!</h2>
      <button
        onClick={logout}
        className="bg-red-600 text-white px-4 py-2 rounded"
      >
        Logout
      </button>
    </div>
  );
}

import React, { useState } from 'react';
import { api } from '../api/api';

export default function Members({ project, onUpdate }) {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = async (e) => {
    const val = e.target.value;
    setSearch(val);
    if (val.trim().length < 2) return setResults([]);
    const users = await api.searchUsers(val);
    setResults(users);
  };

  const handleAdd = async (userId) => {
    await api.addMember(project._id, userId);
    setSearch('');
    setResults([]);
    onUpdate();
  };

  const allMembers = [project.owner, ...(project.members || [])].filter(Boolean);

  return (
    <div className="card">
      <h3>Team Members</h3>
      <div className="member-list">
        {allMembers.map((m) => (
          <div className="member-row" key={m._id}>
            <span className="assignee-chip" style={{ background: m.avatarColor }}>
              {m.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <strong>{m.name}</strong>
              <div className="muted">{m.email}</div>
            </div>
            {String(m._id) === String(project.owner._id) && <span className="owner-badge">Owner</span>}
          </div>
        ))}
      </div>

      <h4>Add a member</h4>
      <input
        placeholder="Search by name or email..."
        value={search}
        onChange={handleSearch}
        className="member-search"
      />
      {results.length > 0 && (
        <div className="search-results">
          {results.map((u) => (
            <div key={u._id} className="search-result-row" onClick={() => handleAdd(u._id)}>
              <span className="assignee-chip" style={{ background: u.avatarColor }}>
                {u.name.charAt(0).toUpperCase()}
              </span>
              <span>
                {u.name} ({u.email})
              </span>
              <button className="btn-secondary">Add</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

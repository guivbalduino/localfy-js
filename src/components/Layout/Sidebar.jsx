import React from 'react';
import { Home, Search, Library, PlusSquare, Heart } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="logo">Localfy</div>
      
      <div className="nav-links">
        <a href="#" className="nav-item active">
          <Home size={24} />
          <span>Home</span>
        </a>
        <a href="#" className="nav-item">
          <Search size={24} />
          <span>Search</span>
        </a>
        <a href="#" className="nav-item">
          <Library size={24} />
          <span>Your Library</span>
        </a>
      </div>

      <div style={{ marginTop: 24 }}>
          <div className="nav-item">
            <PlusSquare size={24} />
            <span>Create Playlist</span>
          </div>
          <div className="nav-item">
            <Heart size={24} />
            <span>Liked Songs</span>
          </div>
      </div>

      <div className="divider"></div>

      <div className="playlists">
          <div className="playlist-item">My Favorites</div>
          <div className="playlist-item">Rock Classics</div>
          <div className="playlist-item">Coding Focus</div>
      </div>
    </div>
  );
};

export default Sidebar;

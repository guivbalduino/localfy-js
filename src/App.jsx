import { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/Layout/Sidebar';
import PlayerBar from './components/Player/PlayerBar';
import useAudioPlayer from './hooks/useAudioPlayer';
import Fuse from 'fuse.js';
import './App.css';

function App() {
  const [songs, setSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { 
    isPlaying, currentSong, duration, currentTime, 
    playSong, togglePlay, seek, handleNext, handlePrev,
    isShuffle, toggleShuffle, isRepeat, toggleRepeat
  } = useAudioPlayer();

  useEffect(() => {
     loadLibrary();
  }, []);

  const loadLibrary = async () => {
      const lib = await window.api.getLibrary();
      setSongs(lib);
  };

  const handleAddFolder = async () => {
    const result = await window.api.selectFolder();
    if (result && !result.error) {
        console.log('Scanned:', result.count);
        loadLibrary();
    }
  };

  // Fuzzy Search Configuration
  const filteredSongs = useMemo(() => {
      if (!searchQuery) return songs;
      
      const fuse = new Fuse(songs, {
          keys: ['title', 'artist', 'album'],
          threshold: 0.3, // Sensitivity
      });
      
      return fuse.search(searchQuery).map(result => result.item);
  }, [songs, searchQuery]);

  return (
    <div className="main-layout">
      <Sidebar />
      
      <main className="content-area">
        <header className="content-header">
           <button onClick={handleAddFolder} className="btn-primary">Add Music Lib</button>
           <input 
             type="text" 
             placeholder="Search songs, artists..." 
             className="search-bar"
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
           />
        </header>

        <div className="songs-list-container">
            <h2>{searchQuery ? 'Search Results' : 'Your Songs'}</h2>
            <div className="songs-grid">
               {filteredSongs.map(song => (
                   <div key={song.id} className="song-row" onClick={() => playSong(song, filteredSongs)}>
                       <div className="song-title">{song.title}</div>
                       <div className="song-artist">{song.artist}</div>
                       <div className="song-album">{song.album}</div>
                   </div>
               ))}
            </div>
            {filteredSongs.length === 0 && <div className="empty-state">No songs found.</div>}
        </div>
      </main>

      <PlayerBar 
        currentSong={currentSong} 
        isPlaying={isPlaying} 
        onTogglePlay={togglePlay}
        currentTime={currentTime}
        duration={duration}
        onSeek={seek}
        onNext={handleNext}
        onPrev={handlePrev}
        isShuffle={isShuffle}
        onToggleShuffle={toggleShuffle}
        isRepeat={isRepeat}
        onToggleRepeat={toggleRepeat}
      />
    </div>
  )
}

export default App;

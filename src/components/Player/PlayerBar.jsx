import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Volume2 } from 'lucide-react';
import './PlayerBar.css';

const PlayerBar = ({ 
  currentSong, isPlaying, onTogglePlay, currentTime, duration, onSeek,
  onNext, onPrev, isShuffle, onToggleShuffle, isRepeat, onToggleRepeat
}) => {
  
  const formatTime = (time) => {
      if (!time) return '0:00';
      const minutes = Math.floor(time / 60);
      const seconds = Math.floor(time % 60);
      return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;

  const handleSeek = (e) => {
      if(duration) {
          const bar = e.currentTarget;
          const rect = bar.getBoundingClientRect();
          const offsetX = e.clientX - rect.left;
          const newTime = (offsetX / rect.width) * duration;
          onSeek(newTime);
      }
  }

  return (
    <div className="player-bar">
      <div className="song-info">
        <div className="album-art-placeholder">
           {currentSong ? 'ART' : ''}
        </div>
        <div className="track-details">
          <div className="track-title">{currentSong ? currentSong.title : 'Not Playing'}</div>
          <div className="track-artist">{currentSong ? currentSong.artist : ''}</div>
        </div>
      </div>

      <div className="player-controls">
        <div className="control-buttons">
          <button className={`control-btn ${isShuffle ? 'active' : ''}`} onClick={onToggleShuffle}><Shuffle size={16} color={isShuffle ? '#1ed760' : undefined} /></button>
          <button className="control-btn" onClick={onPrev}><SkipBack size={20} /></button>
          <button className="control-btn play-pause" onClick={onTogglePlay}>
            {isPlaying ? <Pause size={16} fill="black" /> : <Play size={16} fill="black" />}
          </button>
          <button className="control-btn" onClick={onNext}><SkipForward size={20} /></button>
          <button className={`control-btn ${isRepeat ? 'active' : ''}`} onClick={onToggleRepeat}><Repeat size={16} color={isRepeat ? '#1ed760' : undefined} /></button>
        </div>
        <div className="progress-bar-container">
          <span>{formatTime(currentTime)}</span>
          <div className="progress-bar" onClick={handleSeek}>
            <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
          </div>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <div className="volume-controls">
         <Volume2 size={20} color="#b3b3b3" />
         <div className="progress-bar" style={{ width: '100px' }}>
            <div className="progress-fill" style={{ width: '70%' }}></div>
         </div>
      </div>
    </div>
  );
};

export default PlayerBar;

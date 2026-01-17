const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

const dbPath = path.join(app.getPath('userData'), 'library.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

// Initialize Tables
// Initialize Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS folders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT UNIQUE NOT NULL
  );
  
  CREATE TABLE IF NOT EXISTS songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT UNIQUE NOT NULL,
    title TEXT,
    artist TEXT,
    album TEXT,
    year INTEGER,
    duration REAL,
    picture TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

const init = () => {}; // No-op now, but kept for compatibility or can be removed.

// Prepared Statements
const insertFolder = db.prepare('INSERT OR IGNORE INTO folders (path) VALUES (@path)');
const insertSong = db.prepare(`
  INSERT OR REPLACE INTO songs (path, title, artist, album, year, duration, picture)
  VALUES (@path, @title, @artist, @album, @year, @duration, @picture)
`);

const getAllSongs = db.prepare('SELECT * FROM songs ORDER BY artist, album, title');
const getFolders = db.prepare('SELECT * FROM folders');

module.exports = {
    init,
    insertFolder,
    insertSong,
    getAllSongs,
    getFolders,
    db
};

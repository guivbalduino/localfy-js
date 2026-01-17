const fs = require('fs');
const path = require('path');
const mm = require('music-metadata');
const db = require('./db');

const AUDIO_EXTENSIONS = new Set(['.mp3', '.flac', '.wav', '.m4a', '.ogg']);

async function scanDirectory(dirPath) {
    let files = [];
    try {
        const dirents = await fs.promises.readdir(dirPath, { withFileTypes: true });
        for (const dirent of dirents) {
            const res = path.join(dirPath, dirent.name);
            if (dirent.isDirectory()) {
                files = files.concat(await scanDirectory(res));
            } else if (AUDIO_EXTENSIONS.has(path.extname(res).toLowerCase())) {
                files.push(res);
            }
        }
    } catch (err) {
        console.error('Error scanning folder:', dirPath, err);
    }
    return files;
}

async function processFile(filePath) {
    try {
        const metadata = await mm.parseFile(filePath);
        const { common, format } = metadata;
        
        let picture = null; 
        // We might want to store picture separately or as base64, but for now let's skip heavy blobs to keep DB light?
        // Actually, let's just store a boolean hasPicture or the first picture format for now.
        // Storing the image blob in sqlite can be heavy. Usually we cache it to disk. 
        // For simplicity v1: skip picture BLOBS in DB.
        
        const songData = {
            path: filePath,
            title: common.title || path.basename(filePath, path.extname(filePath)),
            artist: common.artist || 'Unknown Artist',
            album: common.album || 'Unknown Album',
            year: common.year || null,
            duration: format.duration || 0,
            picture: null 
        };
        
        db.insertSong.run(songData);
        return songData;
    } catch (err) {
        console.error('Error reading metadata for:', filePath, err);
        return null; // Return null on failure but keep scanning
    }
}

async function addFolderToLibrary(folderPath) {
    db.insertFolder.run({ path: folderPath });
    const files = await scanDirectory(folderPath);
    
    let processedCount = 0;
    for (const file of files) {
        await processFile(file);
        processedCount++;
        // Optional: Send progress update to renderer if we had a window reference
    }
    return processedCount;
}

module.exports = {
    addFolderToLibrary
};

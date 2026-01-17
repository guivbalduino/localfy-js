import { useState, useRef, useEffect } from 'react';
import { Howl } from 'howler';

const useAudioPlayer = () => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentSong, setCurrentSong] = useState(null);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [queue, setQueue] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [isShuffle, setIsShuffle] = useState(false);
    const [isRepeat, setIsRepeat] = useState(false); // false | 'all' | 'one'

    const soundRef = useRef(null);
    const intervalRef = useRef(null);

    const playSong = (song, newQueue = null) => {
        if (soundRef.current) {
            soundRef.current.unload();
            stopTimer();
        }

        const src = `media://${song.path}`;
        const sound = new Howl({
            src: [src],
            html5: true,
            format: ['mp3', 'flac', 'wav'],
            onplay: () => {
                setIsPlaying(true);
                setDuration(sound.duration());
                startTimer();
            },
            onpause: () => {
                setIsPlaying(false);
                stopTimer();
            },
            onend: () => {
                handleNext(); // Auto play next
            }
        });

        soundRef.current = sound;
        sound.play();
        setCurrentSong(song);

        if (newQueue) {
            setQueue(newQueue);
            const idx = newQueue.findIndex(s => s.id === song.id);
            setCurrentIndex(idx);
        }
    };

    const handleNext = () => {
        if (queue.length === 0) return;
        
        let nextIndex = currentIndex + 1;
        if (isShuffle) {
            nextIndex = Math.floor(Math.random() * queue.length);
        } else if (nextIndex >= queue.length) {
            if (isRepeat) nextIndex = 0;
            else {
                setIsPlaying(false);
                return; // End of queue
            }
        }
        
        playSong(queue[nextIndex]);
        setCurrentIndex(nextIndex);
    };

    const handlePrev = () => {
        if (queue.length === 0) return;
        
        let prevIndex = currentIndex - 1;
        if (currentTime > 3) {
            // Restart song if > 3s
            seek(0);
            return;
        }

        if (prevIndex < 0) prevIndex = queue.length - 1;
        
        playSong(queue[prevIndex]);
        setCurrentIndex(prevIndex);
    };

    const togglePlay = () => {
        if (!soundRef.current) return;
        if (isPlaying) {
            soundRef.current.pause();
        } else {
            soundRef.current.play();
        }
    };

    const seek = (seconds) => {
        if (soundRef.current) {
            soundRef.current.seek(seconds);
            setCurrentTime(seconds);
        }
    };

    // ... (Timer logic same)
    const startTimer = () => {
        clearInterval(intervalRef.current);
        intervalRef.current = setInterval(() => {
            if (soundRef.current) {
                setCurrentTime(soundRef.current.seek());
            }
        }, 1000);
    };

    const stopTimer = () => {
        clearInterval(intervalRef.current);
    };

    useEffect(() => {
        return () => {
            if (soundRef.current) soundRef.current.unload();
            stopTimer();
        };
    }, []);

    return {
        isPlaying,
        currentSong,
        duration,
        currentTime,
        playSong,
        togglePlay,
        seek,
        handleNext,
        handlePrev,
        isShuffle,
        toggleShuffle: () => setIsShuffle(!isShuffle),
        isRepeat,
        toggleRepeat: () => setIsRepeat(!isRepeat),
    };
};

export default useAudioPlayer;

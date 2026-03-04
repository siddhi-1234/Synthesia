import { useReducer, useState, useRef, useEffect } from "react";

const initialAudioState = {
  isPlaying: false,
  isLoading: false,
  isMuted: false,
  volume: 1,
  loopEnabled: false,
  shuffleEnabled: false,
  playbackSpeed: 1,
  currentIndex: null,
  currentSong: null,
  currentTime: 0,
};

//reducer
function audioReducer(state, action) {
  switch (action.type) {
    case "LOADING":
      return { ...state, isLoading: true };
    case "PLAY":
      return { ...state, isPlaying: true, isLoading: false };
    case "PAUSE":
      return { ...state, isPlaying: false };
    case "MUTE":
      return { ...state, isMuted: true };
    case "UNMUTE":
      return { ...state, isMuted: false };
    case "SET_VOLUME":
      return { ...state, volume: action.payload };
    case "TOGGLE_LOOP":
      return {
        ...state,
        loopEnabled: !state.loopEnabled,
        shuffleEnabled: false,
      };
    case "TOGGLE_SHUFFLE":
      return {
        ...state,
        shuffleEnabled: !state.shuffleEnabled,
        loopEnabled: false,
      };
    case "SET_PLAYBACK_SPEED":
      return { ...state, playbackSpeed: action.payload };
    case "SET_CURRENT_TRACK":
      return {
        ...state,
        currentIndex: action.payload.index,
        currentSong: action.payload.song,
        isLoading: true,
      };

    case "SET_CURRENT_TIME":
      return { ...state, currentTime: action.payload };
    default:
      return state;
  }
}

const useAudioPlayer = (songs) => {
  const [audioState, dispatch] = useReducer(audioReducer, initialAudioState);

  const [duration, setDuration] = useState(0);
  const previousVolumeRef = useRef(1);
  const audioRef = useRef(null);

  // --- NEW: Handle Side Effects (Playing audio when song changes) ---
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioState.currentSong) return;

    // Assuming song object has a 'url' or 'src' property
    // If your song object uses a different key, update it here (e.g., audioState.currentSong.file)
    if (audioState.currentSong.url) {
      audio.src = audioState.currentSong.url;
    }

    audio.load();

    // We attempt to play immediately when the track changes
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => dispatch({ type: "PLAY" }))
        .catch((error) => {
          console.error("Auto-play prevented or failed:", error);
          dispatch({ type: "PAUSE" });
        });
    }
  }, [audioState.currentSong]); // Dependency: runs when currentSong updates

  //play song at specific index value
  const playSongAtIndex = (index) => {
    if (!songs || songs.length === 0) {
      console.warn("No songs available to play.");
      return;
    }
    if (index < 0 || index >= songs.length) return;

    const song = songs[index];

    // State update triggers the useEffect above
    dispatch({
      type: "SET_CURRENT_TRACK",
      payload: { index, song },
    });
    dispatch({
      type: "SET_CURRENT_TIME",
      payload: 0,
    });
  };

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => dispatch({ type: "PLAY" }))
        .catch((error) => console.error("Error playing audio:", error));
    } else {
      audio.pause();
      dispatch({ type: "PAUSE" });
    }
  };

  //next song
  const handleNext = () => {
    if (!songs.length) return;
    if (audioState.currentIndex === null) {
      playSongAtIndex(0);
      return;
    }

    //if shuffle is enabled
    if (audioState.shuffleEnabled && songs.length > 1) {
      let randomIndex = audioState.currentIndex;
      // Prevent picking the same song if possible
      while (randomIndex === audioState.currentIndex) {
        randomIndex = Math.floor(Math.random() * songs.length);
      }
      playSongAtIndex(randomIndex);
      return;
    }

    //next without shuffle
    const nextIndex = (audioState.currentIndex + 1) % songs.length;
    playSongAtIndex(nextIndex);
  };

  //previous song
  const handlePrev = () => {
    if (!songs.length) return;
    if (audioState.currentIndex === null) {
      playSongAtIndex(0);
      return;
    }
    const prevIndex =
      (audioState.currentIndex - 1 + songs.length) % songs.length;
    playSongAtIndex(prevIndex);
  };

  //audio event handler
  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio) return;
    dispatch({ type: "SET_CURRENT_TIME", payload: audio.currentTime || 0 });
  };

  const handleLoadedMetadata = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setDuration(audio.duration || 0);
    audio.playbackRate = audioState.playbackSpeed;
    audio.volume = audioState.volume;
    // FIX: State property is 'isMuted', not 'muted'
    audio.muted = audioState.isMuted;
    // We don't force dispatch PLAY here, let the promise in useEffect handle it
  };

  const handleEnded = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audioState.loopEnabled) {
      audio.currentTime = 0;
      // FIX: Added curly braces to .then block and fixed syntax
      audio
        .play()
        .then(() => {
          dispatch({ type: "PLAY" });
          dispatch({ type: "SET_CURRENT_TIME", payload: 0 });
        })
        .catch((e) => console.error("Replay error", e));
    } else {
      handleNext();
    }
  };

  const handleToggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audioState.isMuted) {
      const restoredVolume = previousVolumeRef.current || 1;
      audio.muted = false;
      audio.volume = restoredVolume;
      dispatch({ type: "UNMUTE" });
      dispatch({ type: "SET_VOLUME", payload: restoredVolume });
    } else {
      previousVolumeRef.current = audio.volume || 1;
      audio.muted = true;
      audio.volume = 0;
      dispatch({ type: "MUTE" });
      dispatch({ type: "SET_VOLUME", payload: 0 });
    }
  };

  const handleToggleLoop = () => {
    dispatch({ type: "TOGGLE_LOOP" });
  };

  const handleToggleShuffle = () => {
    dispatch({ type: "TOGGLE_SHUFFLE" });
  };

  const handleChangeSpeed = (newSpeed) => {
    const audio = audioRef.current;
    dispatch({ type: "SET_PLAYBACK_SPEED", payload: newSpeed });
    if (audio) {
      audio.playbackRate = newSpeed;
    }
  };

  const handleSeek = (newTime) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = newTime;
    dispatch({ type: "SET_CURRENT_TIME", payload: newTime });
  };

  const handleChangeVolume = (newVolume) => {
    const audio = audioRef.current;
    if (newVolume > 0) {
      previousVolumeRef.current = newVolume;
    }
    dispatch({ type: "SET_VOLUME", payload: newVolume });
    if (!audio) return;
    audio.volume = newVolume;

    if (newVolume === 0) {
      audio.muted = true;
      dispatch({ type: "MUTE" });
    } else if (audioState.isMuted) {
      audio.muted = false;
      dispatch({ type: "UNMUTE" });
    }
  };

  return {
    //audio ref
    audioRef,
    //current song state
    currentIndex: audioState.currentIndex,
    currentSong: audioState.currentSong,
    isPlaying: audioState.isPlaying,
    isLoading: audioState.isLoading,
    currentTime: audioState.currentTime,
    duration,

    //features toggle
    isMuted: audioState.isMuted,
    loopEnabled: audioState.loopEnabled,
    shuffleEnabled: audioState.shuffleEnabled,
    playbackSpeed: audioState.playbackSpeed,
    volume: audioState.volume,

    //playback controls
    playSongAtIndex,
    handleTogglePlay,
    handleNext,
    handlePrev,

    //audio event handlers
    handleTimeUpdate,
    handleLoadedMetadata,
    handleEnded,

    //feature controls
    handleToggleMute,
    handleToggleLoop,
    handleToggleShuffle,
    handleChangeSpeed,
    handleChangeVolume,
    handleSeek,
  };
};

export default useAudioPlayer;

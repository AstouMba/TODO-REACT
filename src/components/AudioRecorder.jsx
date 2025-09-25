import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Pause, Trash2 } from 'lucide-react';

const AudioRecorder = ({ onAudioChange, initialAudio }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(initialAudio || null);
  const [duration, setDuration] = useState(0);
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef(null);
  const audioRef = useRef(null);
  const streamRef = useRef(null);
  const recordingIntervalRef = useRef(null);

  useEffect(() => {
    if (initialAudio) {
      setAudioUrl(initialAudio);
    }
  }, [initialAudio]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeTypes = [
        'audio/webm;codecs=opus',
        'audio/mp4',
        'audio/webm',
        'audio/wav'
      ];

      let selectedMimeType = null;
      for (const mimeType of mimeTypes) {
        if (MediaRecorder.isTypeSupported(mimeType)) {
          selectedMimeType = mimeType;
          break;
        }
      }

      if (!selectedMimeType) {
        selectedMimeType = '';
      }

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: selectedMimeType
      });
      mediaRecorderRef.current = mediaRecorder;

      const chunks = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: selectedMimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        onAudioChange(blob);
        setDuration(recordingTime);
        setRecordingTime(0);
        clearInterval(recordingIntervalRef.current);

        console.log('Audio recorded with format:', selectedMimeType || 'default');
      };

      // Limiter l'enregistrement à 30 secondes maximum
      setTimeout(() => {
        if (isRecording) {
          stopRecording();
        }
      }, 30000);

      mediaRecorder.start();
      setIsRecording(true);

      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 30) {
            stopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
      if (error.name === 'NotSupportedError') {
        alert('Format audio non supporté. Veuillez essayer un autre navigateur.');
      } else {
        alert('Erreur lors du démarrage de l\'enregistrement: ' + error.message);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  };

  const playAudio = () => {
    if (audioRef.current && audioUrl) {
      audioRef.current.play().catch(error => {
        console.error('Error playing audio:', error);
        alert('Erreur lors de la lecture audio');
      });
      setIsPlaying(true);
    }
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const deleteAudio = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setDuration(0);
    setIsPlaying(false);
    onAudioChange(null);

    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const formatTime = (seconds) => {
    // Vérifier si seconds est un nombre valide
    if (typeof seconds !== 'number' || isNaN(seconds) || !isFinite(seconds)) {
      return "0:30";
    }

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full">
      {/* Recording Button */}
      {!audioUrl && (
        <div className="flex items-center justify-center">
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
              isRecording
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            {isRecording ? (
              <Square size={20} className="text-white" />
            ) : (
              <Mic size={20} className="text-gray-600" />
            )}
          </button>

          {isRecording && (
            <div className="ml-4 flex items-center">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-2"></div>
              <span className="text-sm text-gray-600">
                {formatTime(recordingTime)} / 0:30
              </span>
            </div>
          )}
        </div>
      )}

      {/* Audio Preview */}
      {audioUrl && (
        <div className="bg-gradient-to-r from-pink-300 to-pink-600 rounded-full p-1 shadow-lg">
          <div className="bg-white rounded-full px-4 py-3 flex items-center gap-3">
            <audio
              ref={audioRef}
              src={audioUrl}
              onEnded={() => setIsPlaying(false)}
              onLoadedMetadata={(e) => {
                if (duration === 0) {
                  setDuration(Math.floor(e.target.duration));
                }
              }}
              onError={(e) => {
                console.error('Audio playback error:', e);
                alert('Erreur de lecture audio. Le format audio n\'est pas supporté par votre navigateur.');
              }}
              style={{ display: 'none' }}
              preload="metadata"
            />

            <button
              onClick={isPlaying ? pauseAudio : playAudio}
              className="w-8 h-8 bg-pink-400 rounded-full flex items-center justify-center text-white shadow-sm hover:bg-pink-700 transition-colors"
            >
              {isPlaying ? <Pause size={16} /> : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              )}
            </button>

            <div className="flex items-center gap-1 flex-1">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="bg-pink-600 rounded-full"
                  style={{
                    width: '2px',
                    height: `${Math.random() * 20 + 8}px`,
                    opacity: Math.random() * 0.5 + 0.5
                  }}
                />
              ))}
            </div>

            <span className="text-pink-600 font-mono text-sm font-medium">
              {duration > 0 ? formatTime(duration) : "0:30"}
            </span>

            <button
              onClick={deleteAudio}
              className="w-6 h-6 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Instructions */}
      <p className="text-xs text-gray-500 mt-2 text-center">
        Appuyez pour enregistrer un message vocal
      </p>
    </div>
  );
};

export default AudioRecorder;

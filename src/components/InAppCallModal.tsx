import React, { useState, useEffect, useRef } from 'react';
import { 
  Phone, 
  PhoneOff, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Minimize2, 
  Maximize2, 
  Grid, 
  X, 
  User as UserIcon,
  ShieldCheck,
  Truck,
  Activity,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { 
  ActiveCallSession, 
  telecomAudio, 
  MicStreamManager 
} from '../services/callAndLocationService';

interface InAppCallModalProps {
  callSession: ActiveCallSession | null;
  onEndCall: () => void;
  onUpdateSession: (updated: Partial<ActiveCallSession>) => void;
  onRequestMicPermission?: () => Promise<boolean>;
}

export const InAppCallModal: React.FC<InAppCallModalProps> = ({
  callSession,
  onEndCall,
  onUpdateSession,
  onRequestMicPermission
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [showKeypad, setShowKeypad] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const micManagerRef = useRef<MicStreamManager | null>(null);
  const levelIntervalRef = useRef<any>(null);

  // Manage call audio & duration timer
  useEffect(() => {
    if (!callSession) return;

    if (!micManagerRef.current) {
      micManagerRef.current = new MicStreamManager();
    }

    if (callSession.status === 'calling' || callSession.status === 'ringing') {
      telecomAudio.playRingingTone();

      // Automatically connect call after 3 seconds for realistic interactive experience
      const connectTimer = setTimeout(async () => {
        telecomAudio.playConnectedChime();
        onUpdateSession({
          status: 'connected',
          startedAt: Date.now()
        });

        // Request real microphone on connect if not already granted
        if (micManagerRef.current && !callSession.micPermissionGranted) {
          const granted = await micManagerRef.current.startStream();
          onUpdateSession({ micPermissionGranted: granted });
        }
      }, 3200);

      return () => {
        clearTimeout(connectTimer);
        telecomAudio.stopRingingTone();
      };
    }

    if (callSession.status === 'connected') {
      telecomAudio.stopRingingTone();

      // Duration counter
      const timer = setInterval(() => {
        onUpdateSession({
          durationSeconds: (callSession.durationSeconds || 0) + 1
        });
      }, 1000);

      // Volume level poller
      levelIntervalRef.current = setInterval(() => {
        if (micManagerRef.current && !callSession.isMuted) {
          const lvl = micManagerRef.current.getVolumeLevel();
          // Generate a smooth simulated voice baseline + real mic
          const simulatedVoice = Math.floor(Math.random() * 25) + 15;
          setMicLevel(Math.max(lvl, simulatedVoice));
        } else {
          setMicLevel(0);
        }
      }, 120);

      return () => {
        clearInterval(timer);
        if (levelIntervalRef.current) clearInterval(levelIntervalRef.current);
      };
    }

    if (callSession.status === 'ended') {
      telecomAudio.playCallEndedTone();
      if (micManagerRef.current) {
        micManagerRef.current.stopStream();
      }
      const closeTimeout = setTimeout(() => {
        onEndCall();
      }, 1200);
      return () => clearTimeout(closeTimeout);
    }
  }, [callSession?.status]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      telecomAudio.stopRingingTone();
      if (micManagerRef.current) {
        micManagerRef.current.stopStream();
      }
      if (levelIntervalRef.current) {
        clearInterval(levelIntervalRef.current);
      }
    };
  }, []);

  if (!callSession) return null;

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleMute = () => {
    const nextMute = !callSession.isMuted;
    if (micManagerRef.current) {
      micManagerRef.current.setMute(nextMute);
    }
    onUpdateSession({ isMuted: nextMute });
  };

  const handleToggleSpeaker = () => {
    onUpdateSession({ isSpeakerOn: !callSession.isSpeakerOn });
  };

  const handleManualGrantMic = async () => {
    setPermissionError(null);
    if (onRequestMicPermission) {
      const ok = await onRequestMicPermission();
      if (ok) {
        if (micManagerRef.current) {
          await micManagerRef.current.startStream();
        }
        onUpdateSession({ micPermissionGranted: true });
      } else {
        setPermissionError('Microphone permission was not granted by browser.');
      }
    } else if (micManagerRef.current) {
      const ok = await micManagerRef.current.startStream();
      if (ok) {
        onUpdateSession({ micPermissionGranted: true });
      } else {
        setPermissionError('Microphone permission prompt declined or unavailable.');
      }
    }
  };

  const handleKeypadPress = (digit: string) => {
    telecomAudio.playKeypadTone(digit);
  };

  // Minimized floating banner
  if (isMinimized) {
    return (
      <div className="fixed bottom-20 right-4 z-50 bg-slate-900 text-white rounded-2xl shadow-2xl p-3 px-4 flex items-center gap-3 border border-emerald-500/40 animate-in slide-in-from-bottom duration-200">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-sm">
            {callSession.receiver.name.charAt(0)}
          </div>
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 animate-ping" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-white">{callSession.receiver.name}</span>
            <span className="text-[10px] text-emerald-400 font-mono">
              {callSession.status === 'connected' ? formatDuration(callSession.durationSeconds) : 'Calling...'}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 capitalize">
            {callSession.receiver.role} {callSession.orderDisplayId ? `• ${callSession.orderDisplayId}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-1 ml-2">
          <button
            onClick={() => setIsMinimized(false)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            title="Expand Call"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={onEndCall}
            className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
            title="End Call"
          >
            <PhoneOff className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        className="bg-slate-950 text-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-slate-800 flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with Minimize and encrypted badge */}
        <div className="p-4 flex items-center justify-between text-xs border-b border-slate-800/80">
          <div className="flex items-center gap-1.5 text-emerald-400 font-medium text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>End-to-End Encrypted Voice</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMinimized(true)}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
              title="Minimize call to floating banner"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Call Body */}
        <div className="p-6 flex flex-col items-center text-center space-y-4">
          {/* Avatar with pulsing rings */}
          <div className="relative my-2">
            {callSession.status === 'connected' && (
              <div 
                className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping pointer-events-none" 
                style={{ transform: `scale(${1 + micLevel / 60})` }}
              />
            )}
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center text-3xl font-black shadow-lg shadow-emerald-500/20 relative z-10 border-4 border-slate-900">
              {callSession.receiver.role === 'rider' ? (
                <Truck className="w-10 h-10 text-white" />
              ) : (
                callSession.receiver.name.charAt(0)
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xl font-black text-white tracking-tight">
              {callSession.receiver.name}
            </h3>
            <div className="flex items-center justify-center gap-1.5 mt-1">
              <span className="text-[11px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 border border-emerald-500/30">
                {callSession.receiver.role === 'rider' ? 'Delivery Partner' : callSession.receiver.role}
              </span>
              {callSession.orderDisplayId && (
                <span className="text-[11px] font-mono text-slate-400">
                  {callSession.orderDisplayId}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              {callSession.receiver.phone}
            </p>
          </div>

          {/* Status / Timer */}
          <div className="py-2">
            {callSession.status === 'calling' && (
              <p className="text-sm font-semibold text-amber-400 animate-pulse">
                Initiating connection...
              </p>
            )}
            {callSession.status === 'ringing' && (
              <p className="text-sm font-semibold text-emerald-400 animate-pulse">
                Ringing receiver phone...
              </p>
            )}
            {callSession.status === 'connected' && (
              <div className="space-y-2">
                <span className="text-2xl font-black font-mono tracking-wider text-emerald-400">
                  {formatDuration(callSession.durationSeconds)}
                </span>
                
                {/* Visualizer Waveform */}
                <div className="flex items-center justify-center gap-1 h-6">
                  {[4, 12, 18, 10, 22, 14, 8, 16, 20, 10].map((h, i) => {
                    const activeHeight = Math.max(4, Math.round((h * micLevel) / 35));
                    return (
                      <span
                        key={i}
                        className="w-1 bg-emerald-400 rounded-full transition-all duration-100"
                        style={{ height: `${activeHeight}px` }}
                      />
                    );
                  })}
                </div>
              </div>
            )}
            {callSession.status === 'ended' && (
              <p className="text-sm font-bold text-rose-400">
                Call Ended
              </p>
            )}
          </div>

          {/* Microphone Permission Prompt in UI */}
          {!callSession.micPermissionGranted && callSession.status === 'connected' && (
            <div className="w-full bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 text-left space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>Microphone Permission Needed</span>
              </div>
              <p className="text-[11px] text-slate-300">
                Enable browser microphone permission to speak directly in-app.
              </p>
              <button
                onClick={handleManualGrantMic}
                className="w-full py-1.5 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Allow Microphone Access
              </button>
              {permissionError && (
                <p className="text-[10px] text-rose-400 mt-1">{permissionError}</p>
              )}
            </div>
          )}

          {/* Keypad Drawer */}
          {showKeypad && (
            <div className="w-full bg-slate-900/90 rounded-2xl p-3 border border-slate-800 animate-in fade-in">
              <div className="grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
                  <button
                    key={k}
                    onClick={() => handleKeypadPress(k)}
                    className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-mono font-bold text-sm text-white active:scale-95 transition"
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="p-6 pt-2 bg-slate-900/50 border-t border-slate-800/80">
          <div className="flex items-center justify-around mb-6">
            {/* Mute button */}
            <button
              onClick={handleToggleMute}
              className={`p-3.5 rounded-2xl transition cursor-pointer flex flex-col items-center gap-1 ${
                callSession.isMuted
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
              title={callSession.isMuted ? 'Unmute' : 'Mute'}
            >
              {callSession.isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              <span className="text-[10px] font-medium">{callSession.isMuted ? 'Muted' : 'Mute'}</span>
            </button>

            {/* Keypad toggle */}
            <button
              onClick={() => setShowKeypad(!showKeypad)}
              className={`p-3.5 rounded-2xl transition cursor-pointer flex flex-col items-center gap-1 ${
                showKeypad
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
              title="Keypad"
            >
              <Grid className="w-5 h-5" />
              <span className="text-[10px] font-medium">Keypad</span>
            </button>

            {/* Speaker toggle */}
            <button
              onClick={handleToggleSpeaker}
              className={`p-3.5 rounded-2xl transition cursor-pointer flex flex-col items-center gap-1 ${
                callSession.isSpeakerOn
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
              title="Speakerphone"
            >
              {callSession.isSpeakerOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              <span className="text-[10px] font-medium">HD Voice</span>
            </button>
          </div>

          {/* End Call Button */}
          <div className="flex justify-center">
            <button
              onClick={onEndCall}
              className="w-16 h-16 rounded-full bg-rose-600 hover:bg-rose-700 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-rose-600/40 transition cursor-pointer"
              title="End In-App Call"
            >
              <PhoneOff className="w-7 h-7" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

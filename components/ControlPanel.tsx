import React from 'react';
import { VoiceGender, Emotion, MusicGenre } from '../types';
import { Music, Mic, Sliders, Activity } from 'lucide-react';

interface ControlPanelProps {
  gender: VoiceGender;
  setGender: (g: VoiceGender) => void;
  emotion: Emotion;
  setEmotion: (e: Emotion) => void;
  music: MusicGenre;
  setMusic: (m: MusicGenre) => void;
  speed: number;
  setSpeed: (s: number) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  gender, setGender,
  emotion, setEmotion,
  music, setMusic,
  speed, setSpeed
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6 bg-luxury-800/50 backdrop-blur-md rounded-2xl border border-white/10 shadow-xl">
      
      {/* Voice Selection */}
      <div className="space-y-2">
        <label className="flex items-center text-luxury-gold font-bold text-sm uppercase tracking-wider">
          <Mic className="w-4 h-4 mr-2" /> Chọn Giọng Đọc
        </label>
        <div className="flex bg-luxury-900 rounded-lg p-1 border border-white/10">
          {Object.values(VoiceGender).map((g) => (
            <button
              key={g}
              onClick={() => setGender(g)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-300 ${
                gender === g 
                  ? 'bg-gradient-to-r from-luxury-gold to-orange-500 text-black shadow-lg' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Emotion Selection */}
      <div className="space-y-2">
        <label className="flex items-center text-luxury-gold font-bold text-sm uppercase tracking-wider">
          <Activity className="w-4 h-4 mr-2" /> Cảm Xúc
        </label>
        <div className="relative">
          <select 
            value={emotion}
            onChange={(e) => setEmotion(e.target.value as Emotion)}
            className="w-full bg-luxury-900 text-white rounded-lg px-4 py-2 border border-white/10 focus:border-luxury-gold outline-none appearance-none cursor-pointer hover:bg-luxury-800 transition-colors"
          >
            {Object.values(Emotion).map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
          <div className="absolute right-3 top-3 pointer-events-none text-gray-400 text-xs">▼</div>
        </div>
      </div>

      {/* Music Selection */}
      <div className="space-y-2">
        <label className="flex items-center text-luxury-gold font-bold text-sm uppercase tracking-wider">
          <Music className="w-4 h-4 mr-2" /> Nhạc Nền (Auto Mix)
        </label>
        <div className="relative">
          <select 
            value={music}
            onChange={(e) => setMusic(e.target.value as MusicGenre)}
            className="w-full bg-luxury-900 text-white rounded-lg px-4 py-2 border border-white/10 focus:border-luxury-gold outline-none appearance-none cursor-pointer hover:bg-luxury-800 transition-colors"
          >
            {Object.values(MusicGenre).map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <div className="absolute right-3 top-3 pointer-events-none text-gray-400 text-xs">▼</div>
        </div>
      </div>

      {/* Speed Control */}
      <div className="space-y-2">
        <label className="flex items-center text-luxury-gold font-bold text-sm uppercase tracking-wider">
          <Sliders className="w-4 h-4 mr-2" /> Tốc Độ: {speed}x
        </label>
        <input 
          type="range" 
          min="0.5" 
          max="2.0" 
          step="0.25" 
          value={speed}
          onChange={(e) => setSpeed(parseFloat(e.target.value))}
          className="w-full h-2 bg-luxury-900 rounded-lg appearance-none cursor-pointer accent-luxury-gold"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>Chậm</span>
          <span>Bình thường</span>
          <span>Nhanh</span>
        </div>
      </div>

    </div>
  );
};

export default ControlPanel;
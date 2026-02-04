
import React, { useState, useRef, useEffect } from 'react';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import Visualizer from './components/Visualizer';
import { geminiService, decodeAudioData, decodeBase64 } from './services/geminiService';
import { VoiceGender, Emotion, MusicGenre } from './types';
import { Play, Pause, Download, Video, Loader2, FileText, CheckCircle } from 'lucide-react';

const App: React.FC = () => {
  // --- State ---
  const [text, setText] = useState<string>('');
  const [voice, setVoice] = useState<VoiceGender>(VoiceGender.FEMALE);
  const [emotion, setEmotion] = useState<Emotion>(Emotion.NEUTRAL);
  const [music, setMusic] = useState<MusicGenre>(MusicGenre.CINEMATIC);
  const [speed, setSpeed] = useState<number>(1.0);
  
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [processingStatus, setProcessingStatus] = useState<string>('');
  
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  
  // --- Refs for Audio ---
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const [analyserState, setAnalyserState] = useState<AnalyserNode | null>(null);

  // Initialize AudioContext
  useEffect(() => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    // Standard Gemini TTS sample rate is 24000
    audioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
    
    // Create Analyser
    const analyser = audioContextRef.current.createAnalyser();
    analyser.fftSize = 256;
    analyserRef.current = analyser;
    setAnalyserState(analyser);

    return () => {
      audioContextRef.current?.close();
    };
  }, []);

  const handleGenerate = async () => {
    if (!text.trim()) {
      alert("Vui lòng nhập văn bản!");
      return;
    }

    // Fixed: Removed explicit API_KEY existence check to follow GenAI guidelines regarding API key management UI.
    setIsProcessing(true);
    setProgress(10);
    setProcessingStatus('Đang khởi tạo kiến trúc xử lý Neural...');
    
    handleStop();
    setAudioBuffer(null);

    try {
      setProcessingStatus('AI đang phân tích cảm xúc & ngữ cảnh...');
      await new Promise(r => setTimeout(r, 400));
      setProgress(30);

      const maxChars = 2000;
      const textToProcess = text.length > maxChars ? text.substring(0, maxChars) : text;
      
      setProcessingStatus(text.length > maxChars ? `Đang xử lý ${maxChars} ký tự đầu tiên...` : 'Đang chuyển đổi văn bản sang giọng đọc...');

      const base64Audio = await geminiService.generateSpeech(textToProcess, voice, emotion, speed);
      setProgress(70);

      setProcessingStatus('Đang giải mã âm thanh PCM...');
      
      if (audioContextRef.current) {
        // Gemini TTS returns raw PCM, we must decode it manually using our helper
        const audioData = decodeBase64(base64Audio);
        const decodedBuffer = await decodeAudioData(audioData, audioContextRef.current, 24000);
        setAudioBuffer(decodedBuffer);
      }

      setProgress(100);
      setProcessingStatus('Hoàn tất! Sẵn sàng phát.');
    } catch (error) {
      console.error(error);
      alert("Có lỗi xảy ra khi tạo giọng đọc. Vui lòng thử lại.");
      setProcessingStatus('Lỗi xử lý.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePlay = () => {
    if (!audioBuffer || !audioContextRef.current || !analyserRef.current) return;

    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }

    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBuffer;
    
    source.connect(analyserRef.current);
    analyserRef.current.connect(audioContextRef.current.destination);
    
    source.start(0);
    sourceNodeRef.current = source;
    setIsPlaying(true);

    source.onended = () => {
      setIsPlaying(false);
    };
  };

  const handleStop = () => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
      } catch (e) {
        // Ignore stop errors if already stopped
      }
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
  };

  const handleExportMP4 = () => {
    if (!audioBuffer) return;
    alert("Tính năng Xuất Video MP4 (Server-side rendering) đang được giả lập. Trong phiên bản thực tế, hệ thống sẽ đóng gói Audio + Visualizer thành file MP4.");
  };

  return (
    <div className="min-h-screen pb-20 selection:bg-luxury-gold selection:text-black">
      <Header />

      <main className="container mx-auto px-4 mt-8 max-w-6xl space-y-8">
        
        <div className="bg-luxury-800/30 border border-white/5 rounded-2xl p-6 shadow-lg">
           <div className="flex items-center justify-between mb-4">
              <label className="flex items-center text-luxury-gold font-bold text-lg">
                <FileText className="w-5 h-5 mr-2" /> Kịch Bản / Nội Dung
              </label>
              <span className="text-gray-500 text-xs bg-luxury-900 px-3 py-1 rounded-full border border-white/10">
                {text.length.toLocaleString()} ký tự
              </span>
           </div>
           <textarea
            className="w-full h-48 bg-luxury-900/80 text-white p-4 rounded-xl border border-white/10 focus:border-luxury-gold outline-none resize-none transition-all focus:shadow-[0_0_20px_rgba(251,191,36,0.1)] font-light text-lg leading-relaxed placeholder-gray-600"
            placeholder="Nhập nội dung văn bản của bạn vào đây..."
            value={text}
            onChange={(e) => setText(e.target.value)}
           ></textarea>
        </div>

        <ControlPanel 
          gender={voice} setGender={setVoice}
          emotion={emotion} setEmotion={setEmotion}
          music={music} setMusic={setMusic}
          speed={speed} setSpeed={setSpeed}
        />

        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <button
            onClick={handleGenerate}
            disabled={isProcessing}
            className={`
              group relative overflow-hidden px-8 py-4 rounded-full font-bold text-lg tracking-wider w-full md:w-auto min-w-[250px]
              transition-all duration-300 transform hover:scale-105
              ${isProcessing ? 'bg-gray-700 cursor-not-allowed' : 'bg-gradient-to-r from-luxury-gold to-orange-500 text-black shadow-[0_0_20px_rgba(251,191,36,0.4)] hover:shadow-[0_0_40px_rgba(251,191,36,0.6)]'}
            `}
          >
            <span className="relative z-10 flex items-center justify-center">
              {isProcessing ? (
                 <><Loader2 className="animate-spin mr-2" /> ĐANG XỬ LÝ {progress}%</>
              ) : (
                 <><Video className="mr-2" /> TẠO GIỌNG ĐỌC & VIDEO</>
              )}
            </span>
            {!isProcessing && <div className="absolute inset-0 bg-white/30 translate-y-full group-hover:translate-y-0 transition-transform duration-300 rounded-full"></div>}
          </button>
        </div>

        {processingStatus && (
           <div className="text-center text-sm font-mono text-luxury-accent animate-pulse">
             Console > {processingStatus}
           </div>
        )}

        {audioBuffer && (
          <div className="bg-black/40 backdrop-blur-xl border border-luxury-purple/30 rounded-3xl p-8 animate-in fade-in slide-in-from-bottom-10 duration-700">
             <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-white flex items-center">
                  <CheckCircle className="text-green-500 w-6 h-6 mr-3" /> Studio Preview
                </h3>
                <div className="flex gap-2">
                   <button 
                     onClick={handleExportMP4}
                     className="flex items-center px-4 py-2 bg-luxury-purple/20 hover:bg-luxury-purple/40 text-luxury-purple border border-luxury-purple/50 rounded-lg transition-colors text-sm font-bold"
                   >
                      <Download className="w-4 h-4 mr-2" /> Xuất Video MP4
                   </button>
                </div>
             </div>

             <div className="mb-6 relative group cursor-pointer" onClick={isPlaying ? handleStop : handlePlay}>
                <Visualizer analyser={analyserState} isPlaying={isPlaying} />
                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                     <div className="w-16 h-16 bg-luxury-gold/90 rounded-full flex items-center justify-center shadow-2xl backdrop-blur-sm">
                        <Play className="w-8 h-8 text-black ml-1" />
                     </div>
                  </div>
                )}
             </div>

             <div className="flex justify-center items-center gap-8">
                {isPlaying ? (
                  <button onClick={handleStop} className="p-4 rounded-full bg-red-500/20 text-red-500 border border-red-500/50 hover:bg-red-500 hover:text-white transition-all transform hover:scale-110">
                    <Pause className="w-8 h-8" />
                  </button>
                ) : (
                  <button onClick={handlePlay} className="p-4 rounded-full bg-luxury-gold text-black hover:bg-white hover:shadow-[0_0_30px_white] transition-all transform hover:scale-110">
                    <Play className="w-8 h-8 ml-1" />
                  </button>
                )}
             </div>
          </div>
        )}

      </main>

      <footer className="mt-20 py-8 text-center text-gray-600 text-xs border-t border-white/5">
        <p>POWERED BY GEMINI 2.5 FLASH AUDIO • SIÊU APP VIP PRO © 2025</p>
      </footer>
    </div>
  );
};

export default App;

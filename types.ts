export enum VoiceGender {
  MALE = 'Nam',
  FEMALE = 'Nữ'
}

export enum Emotion {
  NEUTRAL = 'Bình thường',
  HAPPY = 'Vui vẻ',
  SAD = 'Buồn bã',
  DRAMATIC = 'Kịch tính',
  RELAXED = 'Nhẹ nhàng',
  EXCITED = 'Hào hứng'
}

export enum MusicGenre {
  NONE = 'Không nhạc nền',
  CINEMATIC = 'Epic / Điện ảnh',
  CHILL = 'Lofi / Chill',
  SAD = 'Piano Buồn',
  UPBEAT = 'Sôi động / Corporate',
  HORROR = 'Kinh dị / Gay cấn'
}

export interface ProcessingStats {
  totalChars: number;
  estimatedDuration: number; // in seconds
  processedChunks: number;
  totalChunks: number;
}

export interface AppState {
  textInput: string;
  selectedVoice: VoiceGender;
  selectedEmotion: Emotion;
  selectedMusic: MusicGenre;
  speed: number;
  pitch: number;
  isProcessing: boolean;
  progress: number;
  audioBuffer: AudioBuffer | null;
  visualizerData: Uint8Array | null;
  showVideoPreview: boolean;
}
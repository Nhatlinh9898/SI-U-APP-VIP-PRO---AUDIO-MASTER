import { GoogleGenAI, Modality } from "@google/genai";
import { VoiceGender, Emotion } from "../types";

/**
 * Decodes a base64 string into a Uint8Array.
 */
export function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Manually decodes raw PCM (Int16) data into an AudioBuffer.
 * Gemini 2.5 TTS returns raw PCM data at 24000Hz.
 */
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export class GeminiService {
  async generateSpeech(
    text: string,
    gender: VoiceGender,
    emotion: Emotion,
    speed: number
  ): Promise<string> {
    // Re-initialize per-request to ensure the latest API Key is used
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const voiceName = gender === VoiceGender.MALE ? 'Fenrir' : 'Kore';
    
    // Guide the model with descriptive prefix as per documentation examples
    const emotionPrefix = emotion === Emotion.NEUTRAL ? '' : `Say this ${emotion.toLowerCase()}: `;
    const finalPrompt = `${emotionPrefix}${text}`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: finalPrompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName },
            },
          },
        },
      });

      // Navigate through candidates and parts carefully
      const candidate = response.candidates?.[0];
      if (!candidate) {
        throw new Error("Gemini did not return any candidates.");
      }

      let base64Audio = "";
      // Loop through parts to find the audio part, just in case there's text/feedback parts
      for (const part of candidate.content.parts) {
        if (part.inlineData && part.inlineData.data) {
          base64Audio = part.inlineData.data;
          break;
        }
      }
      
      if (!base64Audio) {
        console.error("Gemini Response with missing audio:", JSON.stringify(response, null, 2));
        throw new Error("Không nhận được dữ liệu âm thanh từ Gemini. Vui lòng thử lại với nội dung khác.");
      }

      return base64Audio;
    } catch (error) {
      console.error("Gemini TTS Error Details:", error);
      throw error;
    }
  }

  async analyzeContextForMusic(text: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Phân tích đoạn văn sau và đề xuất một loại nhạc nền phù hợp nhất (chỉ trả về 1 từ khóa trong số: Cinematic, Chill, Sad, Upbeat, Horror). Văn bản: "${text.substring(0, 500)}..."`,
      });
      return response.text?.trim() || "Cinematic";
    } catch (e) {
      return "Cinematic";
    }
  }
}

export const geminiService = new GeminiService();
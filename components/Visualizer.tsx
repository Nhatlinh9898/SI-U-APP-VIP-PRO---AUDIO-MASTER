
import React, { useEffect, useRef } from 'react';

interface VisualizerProps {
  analyser: AnalyserNode | null;
  isPlaying: boolean;
}

const Visualizer: React.FC<VisualizerProps> = ({ analyser, isPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Fixed error: Expected 1 arguments, but got 0. Added undefined as initial value.
  const animationRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!canvasRef.current || !analyser) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High DPI scaling
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);

      if (isPlaying) {
        analyser.getByteFrequencyData(dataArray);
      } else {
        // Fade out effect
        dataArray.fill(0); 
      }

      ctx.fillStyle = '#0f172a'; // Background matching app
      ctx.fillRect(0, 0, rect.width, rect.height);

      const barWidth = (rect.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 2; // Scale down slightly

        // Gradient for bars
        const gradient = ctx.createLinearGradient(0, rect.height - barHeight, 0, rect.height);
        gradient.addColorStop(0, '#fbbf24'); // Gold top
        gradient.addColorStop(1, '#8b5cf6'); // Purple bottom

        ctx.fillStyle = gradient;
        
        // Draw rounded top bars
        ctx.beginPath();
        ctx.roundRect(x, rect.height - barHeight / 2 - 50, barWidth, barHeight / 2 + 50, [2, 2, 0, 0]);
        ctx.fill();

        // Mirror effect (reflection)
        ctx.globalAlpha = 0.2;
        ctx.beginPath();
        ctx.roundRect(x, rect.height - 48, barWidth, barHeight / 4, [0, 0, 2, 2]);
        ctx.fill();
        ctx.globalAlpha = 1.0;

        x += barWidth + 1;
      }
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [analyser, isPlaying]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-48 rounded-lg border border-luxury-gold/30 bg-luxury-900 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]"
    />
  );
};

export default Visualizer;

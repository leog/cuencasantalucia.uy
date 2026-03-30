"use client";

import { memo, useEffect, useRef } from "react";

type WaterSceneProps = {
  level: number;
};

const WAVE_COUNT = 3;

export const WaterScene = memo(function WaterScene({ level }: WaterSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const levelRef = useRef(level);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = canvas.width = rect.width * window.devicePixelRatio;
      height = canvas.height = rect.height * window.devicePixelRatio;
      context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
      width = rect.width;
      height = rect.height;
    };

    resize();
    window.addEventListener("resize", resize);

    const waves = Array.from({ length: WAVE_COUNT }, (_, index) => ({
      offset: Math.random() * Math.PI * 2,
      speed: 0.3 + index * 0.18,
      amplitude: 8 + index * 5,
      frequency: 0.014 - index * 0.0015
    }));

    let elapsed = 0;

    const getWaterTop = (x: number, currentLevel: number) => {
      const baseY = height - (currentLevel / 100) * height;
      return waves.reduce(
        (value, wave) =>
          value + Math.sin(x * wave.frequency + elapsed * wave.speed + wave.offset) * wave.amplitude,
        baseY
      );
    };

    const drawSky = (currentLevel: number) => {
      const waterTop = height - (currentLevel / 100) * height;
      const gradient = context.createLinearGradient(0, 0, 0, waterTop);

      if (currentLevel < 30) {
        gradient.addColorStop(0, "#201105");
        gradient.addColorStop(0.55, "#5a2b0a");
        gradient.addColorStop(1, "#8a4710");
      } else {
        gradient.addColorStop(0, "#071828");
        gradient.addColorStop(0.6, "#0f2d48");
        gradient.addColorStop(1, "#1a4868");
      }

      context.fillStyle = gradient;
      context.fillRect(0, 0, width, waterTop);

      if (currentLevel < 30) {
        context.strokeStyle = "rgba(0,0,0,0.35)";
        context.lineWidth = 1.6;
        for (let index = 0; index < 14; index += 1) {
          const startX = ((index * 137 + 23) % width) + 4;
          const startY = (index * 37) % Math.max(waterTop, 1);
          context.beginPath();
          context.moveTo(startX, startY);
          let cursorX = startX;
          let cursorY = startY;
          for (let segment = 0; segment < 4; segment += 1) {
            cursorX += ((index + 1) * (segment + 3) * 17) % 60 - 30;
            cursorY += ((index + 2) * (segment + 5) * 11) % 30 - 8;
            cursorY = Math.max(0, Math.min(waterTop, cursorY));
            context.lineTo(cursorX, cursorY);
          }
          context.stroke();
        }
      }
    };

    const drawWater = (currentLevel: number) => {
      const deepColor =
        currentLevel < 25
          ? "rgba(110, 85, 20, 0.95)"
          : currentLevel < 50
            ? "rgba(15, 85, 110, 0.95)"
            : "rgba(8, 60, 100, 0.97)";
      const shallowColor =
        currentLevel < 25
          ? "rgba(160, 130, 60, 0.72)"
          : currentLevel < 50
            ? "rgba(30, 150, 180, 0.78)"
            : "rgba(20, 140, 200, 0.82)";

      context.beginPath();
      context.moveTo(0, getWaterTop(0, currentLevel));
      for (let x = 0; x <= width; x += 4) {
        context.lineTo(x, getWaterTop(x, currentLevel));
      }
      context.lineTo(width, height);
      context.lineTo(0, height);
      context.closePath();

      const gradient = context.createLinearGradient(0, height - (currentLevel / 100) * height, 0, height);
      gradient.addColorStop(0, shallowColor);
      gradient.addColorStop(0.5, deepColor);
      gradient.addColorStop(1, "rgba(4, 28, 48, 0.98)");
      context.fillStyle = gradient;
      context.fill();

      context.beginPath();
      context.moveTo(0, getWaterTop(0, currentLevel) + 16);
      for (let x = 0; x <= width; x += 4) {
        context.lineTo(x, getWaterTop(x, currentLevel) + 16);
      }
      context.lineTo(width, height);
      context.lineTo(0, height);
      context.closePath();
      context.fillStyle = currentLevel < 25 ? "rgba(184, 145, 63, 0.18)" : "rgba(110, 220, 255, 0.15)";
      context.fill();

      for (let index = 0; index < 14; index += 1) {
        const shimmerX = (index / 14) * width + Math.sin(elapsed * 0.55 + index) * 18;
        const shimmerY = getWaterTop(shimmerX, currentLevel) + 6;
        context.beginPath();
        context.ellipse(shimmerX, shimmerY, 14 + Math.sin(elapsed * 0.7 + index) * 4, 2.4, 0, 0, Math.PI * 2);
        context.fillStyle =
          currentLevel < 25 ? "rgba(227, 200, 114, 0.18)" : "rgba(196, 243, 255, 0.22)";
        context.fill();
      }
    };

    const loop = (timestamp: number) => {
      elapsed = timestamp / 1000;
      context.clearRect(0, 0, width, height);
      drawSky(levelRef.current);
      drawWater(levelRef.current);
      animationRef.current = requestAnimationFrame(loop);
    };

    animationRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
});

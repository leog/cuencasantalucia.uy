"use client";

import { memo, useEffect, useRef } from "react";

type AnimalsProps = {
  level: number;
};

type Animal = {
  x: number;
  y: number;
  vx: number;
  type: "pato" | "rana" | "pez" | "libelula";
  frame: number;
  frameSpeed: number;
  bobOffset: number;
  size: number;
  flipX: boolean;
};

export const Animals = memo(function Animals({ level }: AnimalsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const levelRef = useRef(level);
  const animalsRef = useRef<Animal[]>([]);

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

    const spawnAnimals = (currentLevel: number) => {
      const animals: Animal[] = [];
      if (currentLevel < 25) return animals;

      const count = currentLevel >= 75 ? 6 : currentLevel >= 50 ? 4 : 2;
      const types: Animal["type"][] =
        currentLevel >= 75
          ? ["pato", "pato", "rana", "pez", "pez", "libelula"]
          : currentLevel >= 50
            ? ["pato", "rana", "pez", "pato"]
            : ["pato", "rana"];

      for (let index = 0; index < count; index += 1) {
        animals.push({
          x: (index / count) * width * 0.8 + width * 0.1,
          y: 0,
          vx: (Math.random() - 0.5) * 30,
          type: types[index % types.length],
          frame: Math.floor(Math.random() * 8),
          frameSpeed: 0.06 + Math.random() * 0.04,
          bobOffset: Math.random() * Math.PI * 2,
          size: 0.7 + Math.random() * 0.4,
          flipX: Math.random() > 0.5
        });
      }

      return animals;
    };

    const getWaterSurface = (x: number, currentLevel: number, elapsed: number) => {
      const baseY = height - (currentLevel / 100) * height;
      return (
        baseY +
        Math.sin(x * 0.008 + elapsed * 0.35) * 12 +
        Math.sin(x * 0.014 + elapsed * 0.55) * 8
      );
    };

    const drawDuck = (x: number, y: number, size: number, frame: number, flipX: boolean, elapsed: number) => {
      context.save();
      context.translate(x, y);
      if (flipX) context.scale(-1, 1);
      const s = size * 28;

      context.beginPath();
      context.ellipse(0, 0, s, s * 0.65, -0.15, 0, Math.PI * 2);
      context.fillStyle = "#f5f5f0";
      context.fill();

      context.beginPath();
      context.ellipse(-s * 0.15, -s * 0.05, s * 0.55, s * 0.38, 0.2, 0, Math.PI * 2);
      context.fillStyle = "#e8e5d8";
      context.fill();

      const headBob = Math.sin(elapsed * 1.2 + frame) * 2;
      context.beginPath();
      context.arc(s * 0.65, -s * 0.6 + headBob, s * 0.42, 0, Math.PI * 2);
      context.fillStyle = "#2d5a1b";
      context.fill();

      context.beginPath();
      context.ellipse(s * 0.98, -s * 0.52 + headBob, s * 0.22, s * 0.12, 0.15, 0, Math.PI * 2);
      context.fillStyle = "#f5a623";
      context.fill();

      context.beginPath();
      context.arc(s * 0.72, -s * 0.65 + headBob, s * 0.08, 0, Math.PI * 2);
      context.fillStyle = "#1a1a1a";
      context.fill();

      context.beginPath();
      context.moveTo(-s * 0.8, -s * 0.1);
      context.quadraticCurveTo(-s * 1.15, -s * 0.55, -s * 0.95, -s * 0.3);
      context.fillStyle = "#2d5a1b";
      context.fill();

      context.strokeStyle = "#f5a623";
      context.lineWidth = s * 0.08;
      context.beginPath();
      context.moveTo(s * 0.1, s * 0.45);
      context.lineTo(s * 0.18, s * 0.72);
      context.moveTo(-s * 0.1, s * 0.45);
      context.lineTo(-s * 0.18, s * 0.72);
      context.stroke();

      context.restore();
    };

    const drawFrog = (x: number, y: number, size: number, elapsed: number) => {
      context.save();
      context.translate(x, y);
      const s = size * 22;

      context.beginPath();
      context.ellipse(0, 0, s, s * 0.75, 0, 0, Math.PI * 2);
      context.fillStyle = "#3a8c2f";
      context.fill();

      context.beginPath();
      context.ellipse(0, s * 0.1, s * 0.6, s * 0.45, 0, 0, Math.PI * 2);
      context.fillStyle = "#8fce7a";
      context.fill();

      const eyeBob = Math.sin(elapsed * 0.9) * 1.5;
      [-1, 1].forEach((side) => {
        context.beginPath();
        context.ellipse(side * s * 0.5, -s * 0.75 + eyeBob, s * 0.28, s * 0.32, 0, 0, Math.PI * 2);
        context.fillStyle = "#5ab040";
        context.fill();
        context.beginPath();
        context.arc(side * s * 0.5, -s * 0.75 + eyeBob, s * 0.16, 0, Math.PI * 2);
        context.fillStyle = "#1a1a1a";
        context.fill();
      });

      context.strokeStyle = "#2d6e24";
      context.lineWidth = s * 0.18;
      context.lineCap = "round";
      [-1, 1].forEach((side) => {
        context.beginPath();
        context.moveTo(side * s * 0.6, s * 0.3);
        context.quadraticCurveTo(side * s * 1.1, s * 0.5, side * s * 0.9, s * 0.85);
        context.stroke();
      });

      context.restore();
    };

    const drawFish = (x: number, y: number, size: number, elapsed: number, flipX: boolean) => {
      context.save();
      context.translate(x, y);
      if (flipX) context.scale(-1, 1);
      const s = size * 20;

      context.beginPath();
      context.moveTo(-s * 0.8, 0);
      context.lineTo(-s * 1.3, -s * 0.5);
      context.lineTo(-s * 1.3, s * 0.5);
      context.closePath();
      context.fillStyle = "#ff7043";
      context.fill();

      context.beginPath();
      context.ellipse(0, 0, s, s * 0.45, 0, 0, Math.PI * 2);
      context.fillStyle = "#ff8a65";
      context.fill();

      context.beginPath();
      context.ellipse(s * 0.05, 0, s * 0.35, s * 0.32, 0, 0, Math.PI * 2);
      context.fillStyle = "rgba(255,255,255,0.25)";
      context.fill();

      context.beginPath();
      context.moveTo(s * 0.1, -s * 0.42);
      context.quadraticCurveTo(s * 0.3, -s * 0.85, s * 0.5, -s * 0.42);
      context.fillStyle = "#ff5722";
      context.fill();

      context.beginPath();
      context.arc(s * 0.55, -s * 0.1, s * 0.12, 0, Math.PI * 2);
      context.fillStyle = "#1a1a1a";
      context.fill();

      if (Math.sin(elapsed * 1.5 + x) > 0.5) {
        context.beginPath();
        context.arc(s * -0.5 + Math.sin(elapsed * 1.8) * 5, -s * 0.7, 3, 0, Math.PI * 2);
        context.strokeStyle = "rgba(160,240,255,0.5)";
        context.lineWidth = 1;
        context.stroke();
      }

      context.restore();
    };

    const drawDragonfly = (x: number, y: number, size: number, elapsed: number) => {
      context.save();
      context.translate(x, y);
      const s = size * 18;
      const wingFlap = Math.sin(elapsed * 25) * 0.5;

      [[-0.3, -wingFlap], [0.3, wingFlap], [-0.3, wingFlap], [0.3, -wingFlap]].forEach(
        ([xOffset, yOffset], index) => {
          context.save();
          context.translate(xOffset * s, yOffset * s - s * 0.1);
          context.rotate(index < 2 ? -0.3 : 0.3);
          context.beginPath();
          context.ellipse(0, 0, s * 0.8, s * 0.25, index < 2 ? -0.4 : 0.4, 0, Math.PI * 2);
          context.fillStyle = "rgba(120,220,255,0.35)";
          context.strokeStyle = "rgba(80,180,220,0.6)";
          context.lineWidth = 0.5;
          context.fill();
          context.stroke();
          context.restore();
        }
      );

      context.beginPath();
      context.ellipse(0, 0, s * 0.18, s * 0.8, 0, 0, Math.PI * 2);
      context.fillStyle = "#00bcd4";
      context.fill();

      context.beginPath();
      context.arc(0, -s * 0.85, s * 0.22, 0, Math.PI * 2);
      context.fillStyle = "#00838f";
      context.fill();

      context.restore();
    };

    resize();
    window.addEventListener("resize", resize);
    animalsRef.current = spawnAnimals(levelRef.current);

    let elapsed = 0;
    let previousTimestamp = 0;

    const update = (delta: number) => {
      const currentLevel = levelRef.current;
      const targetCount = currentLevel >= 75 ? 6 : currentLevel >= 50 ? 4 : currentLevel >= 25 ? 2 : 0;

      if (animalsRef.current.length !== targetCount && currentLevel >= 25) {
        animalsRef.current = spawnAnimals(currentLevel);
      } else if (currentLevel < 25) {
        animalsRef.current = [];
      }

      animalsRef.current.forEach((animal) => {
        animal.frame += animal.frameSpeed * delta;
        const waterY = getWaterSurface(animal.x, currentLevel, elapsed);

        if (animal.type === "pez") {
          animal.y = waterY + 50 + Math.sin(elapsed * 1.1 + animal.bobOffset) * 25;
          animal.x += animal.vx * delta;
          if (animal.x < -50) {
            animal.x = width + 50;
            animal.vx = Math.abs(animal.vx);
          }
          if (animal.x > width + 50) {
            animal.x = -50;
            animal.vx = -Math.abs(animal.vx);
          }
        } else if (animal.type === "libelula") {
          animal.y = waterY - 35 - Math.abs(Math.sin(elapsed * 0.6 + animal.bobOffset)) * 20;
          animal.x += Math.sin(elapsed * 0.35 + animal.bobOffset) * 45 * delta;
          animal.x = Math.max(60, Math.min(width - 60, animal.x));
        } else {
          animal.y = waterY + Math.sin(elapsed * 0.6 + animal.bobOffset) * 4;
          animal.x += animal.vx * delta;
          if (animal.x < 40) animal.vx = Math.abs(animal.vx);
          if (animal.x > width - 40) animal.vx = -Math.abs(animal.vx);
          animal.flipX = animal.vx < 0;
        }
      });
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const currentLevel = levelRef.current;

      animalsRef.current.forEach((animal) => {
        if (animal.type === "pato") {
          drawDuck(animal.x, animal.y, animal.size, animal.frame, animal.flipX, elapsed);
        } else if (animal.type === "rana") {
          drawFrog(animal.x, animal.y, animal.size, elapsed);
        } else if (animal.type === "pez") {
          context.save();
          context.globalAlpha = 0.75;
          drawFish(animal.x, animal.y, animal.size, elapsed, animal.flipX);
          context.restore();
        } else {
          drawDragonfly(animal.x, animal.y, animal.size, elapsed);
        }
      });

      animalsRef.current
        .filter((animal) => animal.type === "pato" || animal.type === "rana")
        .forEach((animal) => {
          const ripple = 22 + Math.sin(elapsed * 1.4 + animal.bobOffset) * 6;
          context.beginPath();
          context.ellipse(animal.x, animal.y + 18, ripple, ripple * 0.28, 0, 0, Math.PI * 2);
          context.strokeStyle =
            currentLevel < 25 ? "rgba(180,140,60,0.3)" : "rgba(130,220,255,0.3)";
          context.lineWidth = 1.5;
          context.stroke();
        });
    };

    const loop = (timestamp: number) => {
      const delta = Math.min((timestamp - previousTimestamp) / 1000, 0.05);
      previousTimestamp = timestamp;
      elapsed = timestamp / 1000;
      update(delta);
      draw();
      animationRef.current = requestAnimationFrame(loop);
    };

    animationRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ zIndex: 2 }}
    />
  );
});

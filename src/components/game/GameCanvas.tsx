'use client';

import { useEffect, useRef, useState } from 'react';
import { Application, Sprite, Graphics, Container, Assets } from 'pixi.js';

interface GameCanvasProps {
  width?: number;
  height?: number;
  paintingUrl?: string;
  onClick?: (x: number, y: number) => void;
  showMarkers?: boolean;
  markers?: Array<{ x: number; y: number; radius: number }>;
}

export default function GameCanvas({
  width = 500,
  height = 667,
  paintingUrl,
  onClick,
  showMarkers = false,
  markers = [],
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    // 创建 Pixi Application
    const app = new Application({
      width,
      height,
      backgroundColor: 0xFDF8EF, // bg-canvas
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    appRef.current = app;
    canvasRef.current.appendChild(app.view as HTMLCanvasElement);

    // 创建画作容器
    const paintingContainer = new Container();
    app.stage.addChild(paintingContainer);

    // 加载画作（占位符：使用色块）
    const loadPainting = async () => {
      if (paintingUrl) {
        try {
          const texture = await Assets.load(paintingUrl);
          const sprite = new Sprite(texture);
          
          // 缩放以适应画布
          const scale = Math.min(width / texture.width, height / texture.height);
          sprite.scale.set(scale);
          sprite.x = (width - sprite.width) / 2;
          sprite.y = (height - sprite.height) / 2;
          
          paintingContainer.addChild(sprite);
        } catch (error) {
          console.error('加载画作失败:', error);
          // 显示占位符
          showPlaceholder(paintingContainer, width, height);
        }
      } else {
        // 显示占位符
        showPlaceholder(paintingContainer, width, height);
      }
      
      setIsLoaded(true);
    };

    loadPainting();

    // 点击事件处理
    app.view.addEventListener('click', (e) => {
      if (!onClick) return;
      
      const rect = app.view.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      
      onClick(x, y);
    });

    // 清理
    return () => {
      app.destroy(true, { children: true });
      appRef.current = null;
    };
  }, [width, height, paintingUrl, onClick]);

  // 更新标记
  useEffect(() => {
    if (!appRef.current || !showMarkers) return;

    const app = appRef.current;
    
    // 清除旧标记
    app.stage.removeChildren();

    // 重新添加画作和标记
    // TODO: 优化标记渲染逻辑

  }, [showMarkers, markers]);

  return (
    <div
      ref={canvasRef}
      className="relative"
      style={{ width, height }}
    >
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-canvas">
          <div className="text-center">
            <div className="text-4xl mb-2">🎨</div>
            <p className="text-sm text-ink-light">加载中...</p>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 显示占位符（色块 + 文字）
 */
function showPlaceholder(container: Container, width: number, height: number) {
  const graphics = new Graphics();

  // 背景渐变
  const gradient = graphics.beginFill(0xF5E6C8); // parchment
  gradient.drawRect(0, 0, width, height);

  // 装饰边框
  graphics.lineStyle(4, 0xD4A843, 1);
  graphics.drawRect(10, 10, width - 20, height - 20);

  // 中心文字
  graphics.endFill();

  container.addChild(graphics);
}

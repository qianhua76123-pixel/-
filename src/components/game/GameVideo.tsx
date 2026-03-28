'use client';

import { useRef, useEffect } from 'react';

export interface GameVideoProps {
  /** 视频地址：同域用 /videos/xxx.mp4，外链需完整 URL（注意跨域与 CDN） */
  src: string;
  poster?: string;
  className?: string;
  /** 进入视口后尝试自动播放（无用户操作时浏览器常要求 muted 才允许） */
  autoPlay?: boolean;
  /** 激励视频常见：先静音自动播，用户点「有声」再取消静音 */
  muted?: boolean;
  /** iOS / 微信内置浏览器：必须 true，否则容易全屏或无法内嵌 */
  playsInline?: boolean;
  /** 是否显示原生控制条（进度条、全屏等） */
  controls?: boolean;
  onPlay?: () => void;
  onEnded?: () => void;
  onError?: () => void;
}

/**
 * 游戏内嵌视频（HTML5 &lt;video&gt;）
 *
 * 真机激励广告一般对接 AdMob / 穿山甲 SDK，由 SDK 弹出全屏 WebView；
 * 自研「看短视频换提示」可直接用本组件 + public 或 CDN 上的 mp4。
 */
export default function GameVideo({
  src,
  poster,
  className = 'w-full max-h-[50vh] rounded-lg bg-black',
  autoPlay = false,
  muted = false,
  playsInline = true,
  controls = true,
  onPlay,
  onEnded,
  onError,
}: GameVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!autoPlay) return;
    const el = ref.current;
    if (!el) return;
    const p = el.play();
    if (p !== undefined) {
      p.catch(() => {
        // 浏览器策略拒绝自动播放时可忽略，由用户点播放
      });
    }
  }, [autoPlay, src]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      className={className}
      playsInline={playsInline}
      muted={muted}
      controls={controls}
      controlsList="nodownload"
      preload="metadata"
      onPlay={onPlay}
      onEnded={onEnded}
      onError={onError}
    />
  );
}

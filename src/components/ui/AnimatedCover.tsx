'use client';

import { useRef, useEffect, useState } from 'react';

export type AnimatedCoverMode = 'video-loop' | 'image';

export interface AnimatedCoverProps {
  mode?: AnimatedCoverMode;
  /** 循环视频（推荐 WebM/MP4，短、小、静音） */
  videoSrc?: string;
  /** 视频首帧或静态兜底图 */
  poster?: string;
  /** 无视频或不支持时显示的图片 */
  imageSrc?: string;
  imageAlt?: string;
  className?: string;
  /** 视频是否静音（封面循环必须静音才易自动播放） */
  muted?: boolean;
  /** 点击/悬停时再尝试播放（提高自动播成功率时可关） */
  autoPlay?: boolean;
}

/**
 * 动态「封面」载体
 *
 * - **video-loop**：全屏/卡片里放一段极短循环视频（博物馆大门、羊皮纸动效等）。
 *   文件放 `public/covers/xxx.webm` + `xxx.mp4` 双格式兼容更好。
 * - **image**：静态图兜底。
 *
 * 其他方案（需另装依赖）：
 * - **Lottie**：`lottie-react` + JSON，矢量、文件小，适合 UI 风动效。
 * - **Rive**：交互更强，适合可点按的吉祥物。
 * - **动图 WebP**：单文件简单，但体积往往比短视频大。
 */
export default function AnimatedCover({
  mode = 'video-loop',
  videoSrc,
  poster,
  imageSrc,
  imageAlt = '',
  className = 'absolute inset-0 h-full w-full object-cover',
  muted = true,
  autoPlay = true,
}: AnimatedCoverProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [videoOk, setVideoOk] = useState(!!videoSrc);

  useEffect(() => {
    if (mode !== 'video-loop' || !videoSrc || !autoPlay) return;
    const el = ref.current;
    if (!el) return;
    const p = el.play();
    if (p !== undefined) {
      p.catch(() => {
        /* 策略拦截时等用户交互后再播，见 onPointerEnter */
      });
    }
  }, [mode, videoSrc, autoPlay]);

  if (mode === 'video-loop' && videoSrc && videoOk) {
    return (
      <video
        ref={ref}
        className={className}
        src={videoSrc}
        poster={poster}
        autoPlay={autoPlay}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        disablePictureInPicture
        onError={() => setVideoOk(false)}
        onPointerEnter={() => {
          const el = ref.current;
          if (el && el.paused) void el.play().catch(() => {});
        }}
      />
    );
  }

  if (imageSrc) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageSrc} alt={imageAlt} className={className} />;
  }

  return null;
}

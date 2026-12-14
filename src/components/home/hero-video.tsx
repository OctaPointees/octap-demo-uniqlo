"use client";

import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/** The home page's full-width video, with the season's headline and the two ways in. */
export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);

  // Some browsers hold autoplay until the page settles (or in power-saving mode): start it once mounted.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    el.muted = true;
    el.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    );
  }, []);

  function toggle() {
    const el = video.current;
    if (!el) return;
    if (el.paused) void el.play().then(() => setPlaying(true));
    else {
      el.pause();
      setPlaying(false);
    }
  }

  return (
    <section aria-label="Bộ sưu tập mùa lễ hội" className="relative h-[calc(100svh-97px)] min-h-[480px] w-full overflow-hidden bg-[#e9eef5]">
      {/* LOCAL ONLY: media copied from ../clone into public/local-clone (git-ignored) */}
      <video
        ref={video}
        className="absolute inset-0 size-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/local-clone/home/hero-poster.jpg"
        aria-hidden
      >
        <source src="/local-clone/home/hero.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 flex w-full flex-col items-start gap-4 px-5 pb-12 text-white sm:px-12 sm:pb-16">
        <span className="bg-primary px-2.5 py-1 font-heading text-xs font-bold tracking-[0.12em] uppercase">Mùa lễ hội 2026</span>
        <h1 className="max-w-3xl font-heading text-5xl leading-[0.95] font-bold uppercase sm:text-7xl">
          Quà tặng cho mọi người
        </h1>
        <p className="max-w-xl text-base text-white/90 sm:text-lg">
          Áo khoác ấm, chất liệu bền và tích điểm thành viên trên mọi đơn hàng.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link href="/products?gender=women" className="bg-white px-8 py-3.5 font-heading text-base font-bold text-black uppercase hover:bg-white/90">
            Mua đồ Nữ
          </Link>
          <Link href="/products?gender=men" className="border-2 border-white px-8 py-3 font-heading text-base font-bold uppercase hover:bg-white hover:text-black">
            Mua đồ Nam
          </Link>
        </div>
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Tạm dừng video" : "Phát video"}
        className="absolute right-4 bottom-4 flex size-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 sm:right-6 sm:bottom-6"
      >
        {playing ? <Pause className="size-4" fill="currentColor" aria-hidden /> : <Play className="size-4" fill="currentColor" aria-hidden />}
      </button>
    </section>
  );
}

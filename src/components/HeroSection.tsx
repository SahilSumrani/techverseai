import React, { useEffect, useRef } from 'react';
import { BorderBeam } from 'border-beam';

const VideoTile: React.FC<{ src: string }> = ({ src }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.defaultMuted = true;
    v.muted = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { rootMargin: '100px', threshold: 0.01 });
    observer.observe(v);
    return () => observer.disconnect();
  }, [src]);

  return (
    <video
      ref={videoRef}
      loop
      muted
      playsInline
      poster={src.replace(/\.mp4$/i, '.jpg')}
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      className="w-full h-full object-cover rounded-xl sm:rounded-2xl pointer-events-none"
    >{['/hero/col1_vid1.mp4','/hero/col2_vid1.mp4'].includes(src) && <source src={src.replace(/\.mp4$/i, '.webm')} type="video/webm" />}<source src={src} type="video/mp4" /></video>
  );
};

export const HeroSection: React.FC = () => {
  // Local optimized media items stored in /public/hero/
  const col1Tiles = [
    { type: 'video', src: '/hero/col1_vid1.mp4' },
    { type: 'image', src: '/hero/col1_img1.webp' },
    { type: 'image', src: '/hero/col1_img2.webp' },
    { type: 'video', src: '/hero/col1_vid2.mp4' },
    { type: 'image', src: '/hero/col1_img3.webp' },
  ];

  const col2Tiles = [
    { type: 'image', src: '/hero/col2_img1.webp' },
    { type: 'video', src: '/hero/col2_vid1.mp4' },
    { type: 'image', src: '/hero/col2_img2.webp' },
    { type: 'image', src: '/hero/col2_img3.webp' },
    { type: 'image', src: '/hero/col2_img4.webp' },
  ];

  const col3Tiles = [
    { type: 'image', src: '/hero/col3_img1.webp' },
    { type: 'image', src: '/hero/col3_img2.webp' },
    { type: 'video', src: '/hero/col3_vid1.mp4' },
    { type: 'image', src: '/hero/col3_img3.webp' },
    { type: 'image', src: '/hero/col3_img4.webp' },
  ];

  const allTilesHorizontal = [...col1Tiles, ...col2Tiles, ...col3Tiles];

  return (
    <section className="font-poppins w-full relative pt-2 pb-10 lg:pt-4 lg:pb-16 min-h-[85vh] flex items-center overflow-visible bg-transparent">

      <div className="max-w-[1440px] 2xl:max-w-[1680px] w-full mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">

          {/* Left Side: Clean Typography, Description & CTAs */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left py-4 sm:py-6 z-10">

            {/* Top Pill Tag */}
            <BorderBeam size="sm" colorVariant="colorful" strength={0.45} theme="light" className="mb-5 rounded-full">
              <a
                href="/about-us#bootstrapped"
                className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 shadow-xs transition-colors hover:border-blue-200 hover:bg-blue-50/40"
                aria-label="Techverse AI is bootstrapped. Read our story."
              >
                <span className="flex h-2 w-2 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-medium text-gray-800 tracking-tight">
                  Bootstrapped &amp; building for growth
                </span>
                <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-blue-700">
                  Read our story
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" aria-hidden="true" className="rotate-180">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 18a30.6 30.6 0 0 1-5.817-5.49.8.8 0 0 1 0-1.02A30.6 30.6 0 0 1 15 6" />
                  </svg>
                </span>
              </a>
            </BorderBeam>

            {/* Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-5xl xl:text-6xl font-bold text-gray-900 tracking-tight leading-[1.12] mb-5">
              <span className="block">Web and App Development</span>
              <span className="block font-semibold text-gray-800">for Businesses in Delhi</span>
            </h1>

            {/* Supporting Subtitle */}
            <p className="text-sm sm:text-lg text-gray-600 font-normal leading-relaxed max-w-xl mb-7 px-1 sm:px-0">
              Techverse AI builds custom websites, mobile apps, ecommerce, SaaS and AI software for businesses in Delhi NCR and across India.
            </p>

            {/* Call to Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 w-full sm:w-auto mb-8 sm:mb-10">
              <a
                href="/customized"
                className="w-full sm:w-auto px-8 py-3.5 sm:py-4 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm sm:text-base rounded-full shadow-md shadow-blue-500/20 hover:shadow-blue-500/35 transition-all transform hover:-translate-y-0.5 inline-flex items-center justify-center gap-2 group min-h-[48px]"
              >
                <span>Let's Explore</span>
                <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
              <a
                href="/contact"
                className="w-full sm:w-auto px-8 py-3.5 sm:py-4 bg-white hover:bg-gray-50 text-gray-900 font-medium text-sm sm:text-base rounded-full border border-gray-300 shadow-xs transition-all hover:border-gray-400 inline-flex items-center justify-center min-h-[48px]"
              >
                Book a Demo
              </a>
            </div>

          </div>

          {/* Right Side: Responsive Layout (Horizontal Left-to-Right Scrolling on Mobile, Full-Height Vertical Marquee on Desktop) */}

          {/* MOBILE VIEW (Horizontal Left-to-Right & Right-to-Left Rows - Full Bleed Edge-to-Edge) */}
          <div className="lg:hidden w-screen relative left-1/2 -translate-x-1/2 mt-4 flex flex-col gap-3 overflow-hidden py-2">

            {/* Row 1: Left to Right */}
            <div className="w-full overflow-hidden">
              <div className="strip-left flex gap-3 px-2">
                {[...allTilesHorizontal, ...allTilesHorizontal].map((tile, idx) => (
                  <div
                    key={idx}
                    className="w-[44vw] xs:w-44 sm:w-52 h-[58vw] xs:h-56 sm:h-64 shrink-0 rounded-2xl overflow-hidden shadow-xs border border-gray-200/80 bg-gray-100"
                  >
                    {tile.type === 'video' ? (
                      <VideoTile src={tile.src} />
                    ) : (
                      <img
                        src={tile.src}
                        alt={`Showcase Mobile ${idx}`}
                        width="300"
                        height="300"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Row 2: Right to Left */}
            <div className="w-full overflow-hidden">
              <div className="strip-right flex gap-3 px-2">
                {[...allTilesHorizontal, ...allTilesHorizontal].map((tile, idx) => (
                  <div
                    key={idx}
                    className="w-[44vw] xs:w-44 sm:w-52 h-[58vw] xs:h-56 sm:h-64 shrink-0 rounded-2xl overflow-hidden shadow-xs border border-gray-200/80 bg-gray-100"
                  >
                    {tile.type === 'video' ? (
                      <VideoTile src={tile.src} />
                    ) : (
                      <img
                        src={tile.src}
                        alt={`Showcase Mobile ${idx}`}
                        width="300"
                        height="300"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* DESKTOP VIEW (Vertical Full-Height Marquee Deck) */}
          <div className="hidden lg:block lg:col-span-6 w-full lg:absolute lg:-top-24 xl:-top-28 lg:right-0 lg:w-[48vw] xl:w-[50vw] lg:h-[calc(100%+115px)] z-0 overflow-hidden">
            <div className="grid grid-cols-3 gap-4 h-full overflow-hidden p-2 bg-transparent relative">

              {/* Column 1 - Marquee Up */}
              <div className="flex flex-col gap-4 animate-marquee-up pt-2">
                {[...col1Tiles, ...col1Tiles].map((tile, idx) => (
                  <div
                    key={idx}
                    className="relative group rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.03] shrink-0 h-56 bg-gray-100"
                  >
                    {tile.type === 'video' ? (
                      <VideoTile src={tile.src} />
                    ) : (
                      <img
                        src={tile.src}
                        alt={`Superside Hero Item ${idx}`}
                        width="300"
                        height="300"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Column 2 - Marquee Down */}
              <div className="flex flex-col gap-4 animate-marquee-down">
                {[...col2Tiles, ...col2Tiles].map((tile, idx) => (
                  <div
                    key={idx}
                    className="relative group rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.03] shrink-0 h-56 bg-gray-100"
                  >
                    {tile.type === 'video' ? (
                      <VideoTile src={tile.src} />
                    ) : (
                      <img
                        src={tile.src}
                        alt={`Superside Hero Item ${idx}`}
                        width="300"
                        height="300"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Column 3 - Marquee Up */}
              <div className="flex flex-col gap-4 animate-marquee-up pt-6">
                {[...col3Tiles, ...col3Tiles].map((tile, idx) => (
                  <div
                    key={idx}
                    className="relative group rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.03] shrink-0 h-56 bg-gray-100"
                  >
                    {tile.type === 'video' ? (
                      <VideoTile src={tile.src} />
                    ) : (
                      <img
                        src={tile.src}
                        alt={`Superside Hero Item ${idx}`}
                        width="300"
                        height="300"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                ))}
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

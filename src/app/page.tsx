"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Register GSAP ScrollTrigger plugin on client side
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Helper to split text into individual letter elements for staggered reveals
  const splitText = (text: string) => {
    return text.split("").map((char, index) => (
      <span key={index} className="inline-block overflow-hidden leading-none select-none">
        <span className="reveal-letter inline-block translate-y-[100%]">
          {char === " " ? "\u00A0" : char}
        </span>
      </span>
    ));
  };

  // GSAP Animations
  useGSAP(
    () => {
      // 1. Entrance timeline on page load
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

      // Fade-out black overlay mask to create entrance
      tl.to(".intro-overlay", {
        opacity: 0,
        duration: 1.2,
        delay: 0.2,
        pointerEvents: "none",
      });

      // Navbar: fades in from top on page load with 0.5s delay
      gsap.fromTo(
        "nav",
        { opacity: 0, y: -30 },
        { opacity: 1, y: 0, duration: 1.0, delay: 0.5, ease: "power3.out" }
      );

      // Hero text BLKOUT: fade in + scale up on page load
      tl.fromTo(
        ".hero-title",
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 1.5 },
        "-=0.8"
      );

      // Tagline: fade in + scale up on page load
      tl.fromTo(
        ".hero-tagline",
        { opacity: 0, scale: 0.8 },
        {
          opacity: 1,
          scale: 1,
          duration: 1.2,
        },
        "-=1.0"
      );

      // Fade the scroll down indicator
      tl.fromTo(
        ".hero-arrow",
        { opacity: 0, y: -15 },
        { opacity: 0.8, y: 0, duration: 1.0 },
        "-=0.8"
      );

      // 2. Parallax & fade out animations for hero elements on scroll
      gsap.to(".hero-content", {
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
        y: 150,
        opacity: 0,
        scale: 0.95,
        ease: "none",
      });

      gsap.to(".hero-video-container", {
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
        yPercent: 15,
        scale: 1.05,
        ease: "none",
      });

      // 3. Scroll progress bar at top of page (in white)
      gsap.to(".progress-bar", {
        width: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: "body",
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      // 4. Section titles: split letters reveal from bottom on scroll
      const headings = gsap.utils.toArray(".reveal-heading");
      headings.forEach((heading: any) => {
        const letters = heading.querySelectorAll(".reveal-letter");
        gsap.fromTo(
          letters,
          {
            y: "100%",
          },
          {
            y: "0%",
            duration: 0.8,
            stagger: 0.03,
            ease: "power3.out",
            scrollTrigger: {
              trigger: heading,
              start: "top 85%",
            },
          }
        );
      });

      // 5. Horizontal scrolling section for the lookbook grid
      const grid = gridRef.current;
      if (grid) {
        const getScrollAmount = () => {
          return grid.scrollWidth - window.innerWidth + 120; // grid scroll width minus viewport offset
        };

        const horizontalTween = gsap.to(grid, {
          x: () => -getScrollAmount(),
          ease: "none",
          scrollTrigger: {
            trigger: "#collection",
            pin: true,
            scrub: 1,
            start: "top top",
            end: () => `+=${getScrollAmount()}`,
            invalidateOnRefresh: true,
          },
        });

        // Product cards: subtle scale from 0.9 to 1.0 as they enter viewport horizontally
        const cards = gsap.utils.toArray(".grid-item");
        cards.forEach((card: any) => {
          gsap.fromTo(
            card,
            { scale: 0.9, opacity: 0.8 },
            {
              scale: 1.0,
              opacity: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: card,
                containerAnimation: horizontalTween, // bind triggering to horizontal scroll progress
                start: "left 95%",
                end: "left 70%",
                scrub: true,
              },
            }
          );
        });

        // Background text parallax: slides at 0.5x the horizontal scroll speed
        gsap.to(".lookbook-bg-text", {
          x: () => -getScrollAmount() * 0.5,
          ease: "none",
          scrollTrigger: {
            trigger: "#collection",
            scrub: true,
            start: "top top",
            end: () => `+=${getScrollAmount()}`,
            invalidateOnRefresh: true,
          },
        });
      }

      // 6. Black & white model images in last section slide up from bottom on scroll
      gsap.fromTo(
        ".manifesto-image-wrapper",
        {
          opacity: 0,
          y: 100,
        },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".manifesto-images",
            start: "top 85%",
          },
        }
      );
    },
    { scope: containerRef }
  );

  // Smooth scroll handler to next section
  const handleScrollDown = () => {
    const nextSection = document.getElementById("collection");
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div ref={containerRef} className="relative w-full bg-black text-white selection:bg-white selection:text-black">
      {/* Intro Overlay mask for dramatic dark reveal */}
      <div className="intro-overlay fixed inset-0 z-50 bg-black" />

      {/* Scroll Progress Bar in white */}
      <div className="fixed top-0 left-0 w-full h-[3px] bg-white/10 z-50">
        <div className="progress-bar h-full bg-white w-0" />
      </div>

      {/* Navigation Header */}
      <nav className="fixed top-0 left-0 w-full z-40 flex items-center justify-between px-6 py-6 md:px-12 md:py-8 border-b border-white/5 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-[2px]">
        <div className="font-bebas text-2xl tracking-[0.2em] font-bold cursor-pointer hover:opacity-80 transition-opacity">
          BLKOUT
        </div>
        <div className="hidden md:flex items-center space-x-12 font-space text-[11px] font-medium tracking-[0.25em] uppercase text-white/60">
          <a href="#collection" className="hover:text-white transition-colors duration-300">
            Shop
          </a>
          <a href="#about" className="hover:text-white transition-colors duration-300">
            Collections
          </a>
          <a href="#manifesto" className="hover:text-white transition-colors duration-300">
            Manifesto
          </a>
        </div>
        <div>
          <button className="font-space text-[10px] uppercase tracking-[0.2em] border border-white/20 px-5 py-2.5 rounded-none hover:bg-white hover:text-black hover:border-white transition-all duration-300">
            Cart (0)
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="hero-section relative h-screen w-full flex items-center justify-center overflow-hidden bg-black"
      >
        {/* Background Video Container */}
        <div className="hero-video-container absolute inset-0 w-full h-full z-0">
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="w-full h-full object-cover scale-[1.02]"
            poster="data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs="
          >
            <source src="https://www.pexels.com/download/video/10352450/" type="video/mp4" />
          </video>
          {/* Streetwear inspired color correction overlays */}
          <div className="absolute inset-0 bg-black/55 z-10" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black z-10" />
        </div>

        {/* Hero Content */}
        <div className="hero-content relative z-20 flex flex-col items-center justify-center text-center px-4">
          <h1 className="hero-title font-bebas text-[16vw] sm:text-[13vw] md:text-[10vw] font-bold tracking-tight leading-[0.85] select-none text-white drop-shadow-[0_10px_50px_rgba(0,0,0,0.8)]">
            BLKOUT
          </h1>
          <p className="hero-tagline font-space text-[2.2vw] sm:text-xs md:text-sm text-white/80 font-medium tracking-[0.8em] mt-6 md:mt-8 uppercase select-none">
            Wear The Streets
          </p>
        </div>

        {/* Animated Bouncing Scroll Indicator */}
        <button
          onClick={handleScrollDown}
          className="hero-arrow absolute bottom-8 md:bottom-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 cursor-pointer group text-white/50 hover:text-white transition-colors duration-300"
          aria-label="Scroll to collection"
        >
          <span className="font-space text-[9px] uppercase tracking-[0.3em] opacity-80 group-hover:opacity-100 transition-opacity">
            Scroll
          </span>
          <div className="relative w-8 h-8 flex items-center justify-center">
            <svg
              className="w-5 h-5 animate-bounce mt-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M19.5 8.25l-7.5 7.5-7.5-7.5"
              />
            </svg>
          </div>
        </button>
      </section>

      {/* Lookbook / Collection Section (Horizontal Scroll Track) */}
      <section
        id="collection"
        className="relative z-30 h-screen w-full bg-black overflow-hidden flex items-center border-t border-white/5"
      >
        {/* Parallax Background Text (slides at 0.5x speed) */}
        <div className="lookbook-bg-text absolute left-0 top-1/2 -translate-y-1/2 font-bebas text-[25vw] text-white/[0.015] uppercase select-none pointer-events-none whitespace-nowrap z-0">
          BLKOUT SYSTEM SHADOW SECTOR 01 CORE WEAR LABELS
        </div>

        <div className="max-w-none w-full px-6 md:px-16 relative z-10">
          {/* Horizontal scroll grid */}
          <div ref={gridRef} className="grid-container flex flex-nowrap items-center gap-12 md:gap-24 w-max py-10">
            
            {/* Horizontal Header */}
            <div className="section-header-horizontal w-[85vw] md:w-[35vw] shrink-0 flex flex-col justify-center select-none pr-6 md:pr-12">
              <span className="font-space text-[10px] text-white/40 tracking-[0.4em] uppercase block mb-3">
                Latest Release
              </span>
              <h2 className="reveal-heading font-bebas text-5xl md:text-8xl tracking-wider uppercase font-bold text-white leading-[0.9] flex flex-wrap">
                {splitText("DROP 001 / RECONSTRUCT")}
              </h2>
              <p className="font-space text-xs md:text-sm text-white/50 max-w-sm tracking-wide leading-relaxed mt-6">
                Utilitarian patterns, premium heavyweight materials, and raw edge details designed for the concrete jungle.
              </p>
            </div>

            {/* Card 1 - Parka */}
            <div className="grid-item w-[80vw] sm:w-[50vw] md:w-[36vw] shrink-0 flex flex-col group cursor-pointer">
              <div className="relative aspect-[4/5] md:aspect-[3/4] w-full overflow-hidden bg-zinc-900 border border-white/5">
                <Image
                  src="/assets/img1.jpg"
                  alt="BLKOUT Streetwear Lookbook Item 1"
                  fill
                  sizes="(max-width: 640px) 80vw, (max-width: 768px) 50vw, 36vw"
                  className="object-cover grayscale brightness-95 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
                  priority
                />
                <div className="absolute top-4 left-4 bg-black/80 px-3 py-1 font-space text-[9px] uppercase tracking-wider text-white border border-white/10">
                  New Arrival
                </div>
              </div>
              <div className="flex justify-between items-start mt-5 font-space">
                <div>
                  <h3 className="text-sm font-semibold tracking-wider text-white uppercase group-hover:text-white/80 transition-colors">
                    01 // Tactical Heavy shell Jacket
                  </h3>
                  <span className="text-[10px] text-white/40 tracking-widest uppercase mt-1 block">
                    Techwear Outerwear
                  </span>
                </div>
                <span className="text-sm text-white/80 font-medium">$285.00</span>
              </div>
            </div>

            {/* Card 2 - Cargo (Offset Down) */}
            <div className="grid-item w-[80vw] sm:w-[50vw] md:w-[32vw] shrink-0 flex flex-col group cursor-pointer self-end md:translate-y-12">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-900 border border-white/5">
                <Image
                  src="/assets/img2.jpg"
                  alt="BLKOUT Streetwear Lookbook Item 2"
                  fill
                  sizes="(max-width: 640px) 80vw, (max-width: 768px) 50vw, 32vw"
                  className="object-cover grayscale brightness-95 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
                />
                <div className="absolute top-4 left-4 bg-black/80 px-3 py-1 font-space text-[9px] uppercase tracking-wider text-white border border-white/10">
                  Limited Drop
                </div>
              </div>
              <div className="flex justify-between items-start mt-5 font-space">
                <div>
                  <h3 className="text-sm font-semibold tracking-wider text-white uppercase group-hover:text-white/80 transition-colors">
                    02 // Reconstruct Cargo Pant
                  </h3>
                  <span className="text-[10px] text-white/40 tracking-widest uppercase mt-1 block">
                    Modular Trousers
                  </span>
                </div>
                <span className="text-sm text-white/80 font-medium">$195.00</span>
              </div>
            </div>

            {/* Card 3 - Harness */}
            <div className="grid-item w-[80vw] sm:w-[50vw] md:w-[32vw] shrink-0 flex flex-col group cursor-pointer">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-900 border border-white/5">
                <Image
                  src="/assets/img3.jpg"
                  alt="BLKOUT Streetwear Lookbook Item 3"
                  fill
                  sizes="(max-width: 640px) 80vw, (max-width: 768px) 50vw, 32vw"
                  className="object-cover grayscale brightness-95 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
                />
              </div>
              <div className="flex justify-between items-start mt-5 font-space">
                <div>
                  <h3 className="text-sm font-semibold tracking-wider text-white uppercase group-hover:text-white/80 transition-colors">
                    03 // Cyberpunk Utility Harness
                  </h3>
                  <span className="text-[10px] text-white/40 tracking-widest uppercase mt-1 block">
                    Modular Accessories
                  </span>
                </div>
                <span className="text-sm text-white/80 font-medium">$120.00</span>
              </div>
            </div>

            {/* Card 4 - Hoodie (Offset Up) */}
            <div className="grid-item w-[80vw] sm:w-[50vw] md:w-[36vw] shrink-0 flex flex-col group cursor-pointer self-start md:-translate-y-12">
              <div className="relative aspect-[4/5] md:aspect-[3/4] w-full overflow-hidden bg-zinc-900 border border-white/5">
                <Image
                  src="/assets/img4.jpg"
                  alt="BLKOUT Streetwear Lookbook Item 4"
                  fill
                  sizes="(max-width: 640px) 80vw, (max-width: 768px) 50vw, 36vw"
                  className="object-cover grayscale brightness-95 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
                />
              </div>
              <div className="flex justify-between items-start mt-5 font-space">
                <div>
                  <h3 className="text-sm font-semibold tracking-wider text-white uppercase group-hover:text-white/80 transition-colors">
                    04 // High-Neck Mask Hoodie
                  </h3>
                  <span className="text-[10px] text-white/40 tracking-widest uppercase mt-1 block">
                    Heavyweight Fleece
                  </span>
                </div>
                <span className="text-sm text-white/80 font-medium">$165.00</span>
              </div>
            </div>

            {/* Card 5 - Goggles */}
            <div className="grid-item w-[80vw] sm:w-[50vw] md:w-[32vw] shrink-0 flex flex-col group cursor-pointer">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-900 border border-white/5">
                <Image
                  src="/assets/img5.jpg"
                  alt="BLKOUT Streetwear Lookbook Item 5"
                  fill
                  sizes="(max-width: 640px) 80vw, (max-width: 768px) 50vw, 32vw"
                  className="object-cover grayscale brightness-95 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
                />
              </div>
              <div className="flex justify-between items-start mt-5 font-space">
                <div>
                  <h3 className="text-sm font-semibold tracking-wider text-white uppercase group-hover:text-white/80 transition-colors">
                    05 // Off-Grid Tactical Goggles
                  </h3>
                  <span className="text-[10px] text-white/40 tracking-widest uppercase mt-1 block">
                    Eyewear Hardware
                  </span>
                </div>
                <span className="text-sm text-white/80 font-medium">$140.00</span>
              </div>
            </div>

            {/* Card 6 - Boot */}
            <div className="grid-item w-[80vw] sm:w-[50vw] md:w-[32vw] shrink-0 flex flex-col group cursor-pointer">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-900 border border-white/5">
                <Image
                  src="/assets/img6.jpg"
                  alt="BLKOUT Streetwear Lookbook Item 6"
                  fill
                  sizes="(max-width: 640px) 80vw, (max-width: 768px) 50vw, 32vw"
                  className="object-cover grayscale brightness-95 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
                />
              </div>
              <div className="flex justify-between items-start mt-5 font-space">
                <div>
                  <h3 className="text-sm font-semibold tracking-wider text-white uppercase group-hover:text-white/80 transition-colors">
                    06 // Combat Leather Utility Boot
                  </h3>
                  <span className="text-[10px] text-white/40 tracking-widest uppercase mt-1 block">
                    Hardware Footwear
                  </span>
                </div>
                <span className="text-sm text-white/80 font-medium">$320.00</span>
              </div>
            </div>
            
          </div>
        </div>
      </section>

      {/* Brand Manifesto Section */}
      <section
        id="manifesto"
        className="relative z-30 bg-neutral-950 py-32 px-6 md:px-12 border-t border-white/5"
      >
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
          <span className="font-space text-[10px] text-white/40 tracking-[0.4em] uppercase mb-8">
            Our Manifesto
          </span>
          <h3 className="reveal-heading font-bebas text-4xl md:text-7xl leading-tight text-white mb-12 select-none max-w-2xl flex flex-wrap justify-center">
            {splitText("THE STREETS ARE NOT A PATH. THEY ARE THE FABRIC.")}
          </h3>
          <p className="font-space text-sm md:text-base text-white/60 tracking-wider leading-loose max-w-xl">
            BLKOUT is designed for the anonymous. For those who move in the shadows and define the culture from within. We create clothing that works as armor for the modern metropolis, blending high-end military utility with minimal, brutalist design.
          </p>

          {/* Black & White Model Images (slide up on scroll) */}
          <div className="manifesto-images grid grid-cols-2 gap-6 md:gap-12 max-w-3xl w-full my-16">
            <div className="manifesto-image-wrapper overflow-hidden bg-zinc-900 border border-white/5 aspect-[3/4]">
              <Image
                src="/assets/img7.jpg"
                alt="BLKOUT Model Image 7"
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover grayscale transition-transform duration-700 hover:scale-105"
              />
            </div>
            <div className="manifesto-image-wrapper overflow-hidden bg-zinc-900 border border-white/5 aspect-[3/4]">
              <Image
                src="/assets/img8.jpg"
                alt="BLKOUT Model Image 8"
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover grayscale transition-transform duration-700 hover:scale-105"
              />
            </div>
          </div>

          <div className="h-[2px] w-24 bg-white/20 mt-8" />
          <span className="font-bebas text-xl tracking-[0.3em] uppercase text-white/80 mt-8">
            EST. 2026 / CORE SYSTEM
          </span>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-30 bg-black border-t border-white/5 px-6 py-12 md:px-12 md:py-20 font-space">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
          <div>
            <h4 className="font-bebas text-3xl tracking-widest text-white mb-4">BLKOUT</h4>
            <p className="text-xs text-white/30 uppercase tracking-[0.15em]">
              © 2026 BLKOUT SYSTEM. ALL RIGHTS RESERVED.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-12 gap-y-4 text-xs text-white/50 tracking-wider uppercase">
            <a href="#" className="hover:text-white transition-colors duration-300">
              Terms
            </a>
            <a href="#" className="hover:text-white transition-colors duration-300">
              Privacy
            </a>
            <a href="#" className="hover:text-white transition-colors duration-300">
              Sizing
            </a>
            <a href="#" className="hover:text-white transition-colors duration-300">
              Instagram
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

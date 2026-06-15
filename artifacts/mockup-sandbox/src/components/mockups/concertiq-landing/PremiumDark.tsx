import React, { useState } from 'react';
import { Search, Map, Zap, CheckCircle, ChevronRight, ArrowRight, Play, Disc } from 'lucide-react';

export function PremiumDark() {
  const [searchFocused, setSearchFocused] = useState(false);
  
  const artists = [
    "Taylor Swift", "Billie Eilish", "The Weeknd", 
    "Kendrick Lamar", "Coldplay", "Arctic Monkeys", 
    "Olivia Rodrigo", "Harry Styles", "Bad Bunny", "Radiohead"
  ];

  const features = [
    {
      title: "Predict the setlist",
      desc: "Algorithmically modeled probabilities based on their current tour.",
      icon: <Disc className="w-5 h-5 text-amber-500/70" />
    },
    {
      title: "Sync every lyric",
      desc: "Line-by-line preparation so you never miss a word in the crowd.",
      icon: <MusicIcon className="w-5 h-5 text-amber-500/70" />
    },
    {
      title: "Map the energy arc",
      desc: "Anticipate the emotional peaks and acoustic lulls of the show.",
      icon: <Zap className="w-5 h-5 text-amber-500/70" />
    },
    {
      title: "Track your prep score",
      desc: "Know exactly how ready you are before you walk through the gates.",
      icon: <CheckCircle className="w-5 h-5 text-amber-500/70" />
    }
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-200 selection:bg-amber-500/30 selection:text-amber-200 overflow-x-hidden font-sans">
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&family=DM+Mono:wght@400;500&display=swap');
        
        .font-sans { font-family: 'DM Sans', sans-serif; }
        .font-mono { font-family: 'DM Mono', monospace; }
        
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        
        .animate-ticker {
          animation: ticker 20s linear infinite;
        }

        @keyframes subtle-pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.7; }
        }

        .animate-subtle-pulse {
          animation: subtle-pulse 4s ease-in-out infinite;
        }

        .premium-gradient {
          background: radial-gradient(circle at 50% 0%, rgba(245, 158, 11, 0.15) 0%, transparent 60%);
        }
      `}} />

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 px-6 py-6 flex justify-between items-center bg-gradient-to-b from-[#050505] to-transparent">
        <div className="font-mono text-xs tracking-[0.2em] text-neutral-400 font-medium">
          CONCERTIQ
        </div>
        <button className="text-xs font-mono tracking-widest uppercase bg-transparent border border-neutral-800 hover:border-amber-500/50 hover:text-amber-400 transition-all duration-500 px-6 py-2.5 rounded-full text-neutral-300">
          Start Prepping
        </button>
      </nav>

      {/* Hero Section */}
      <div className="relative min-h-[90vh] flex flex-col items-center justify-center pt-20 premium-gradient">
        {/* Background Image Overlay */}
        <div className="absolute inset-0 z-0 opacity-20 mix-blend-screen pointer-events-none flex justify-center">
          <img src="/__mockup/images/premium-bg.png" alt="" className="object-cover w-full h-full max-w-[1400px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center text-center max-w-4xl px-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-800/60 bg-neutral-900/30 backdrop-blur-sm mb-8">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-subtle-pulse"></div>
            <span className="text-[10px] font-mono tracking-widest uppercase text-amber-500/80">Intelligence for the obsessed</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-light tracking-tight leading-[1.05] text-white mb-6">
            Know every note <br/><span className="text-neutral-500 italic font-light">before they play it.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-neutral-400 font-light max-w-2xl mb-16 leading-relaxed">
            The concert prep app that maps the energy, syncs the lyrics, and predicts the setlist with startling accuracy.
          </p>

          {/* Search Bar */}
          <div className={`relative w-full max-w-xl transition-all duration-500 ${searchFocused ? 'scale-[1.02]' : 'scale-100'}`}>
            <div className={`absolute -inset-1 rounded-2xl blur-md transition-all duration-500 ${searchFocused ? 'bg-amber-500/10' : 'bg-transparent'}`}></div>
            <div className="relative bg-[#0a0a0a] border border-neutral-800 rounded-2xl p-2 flex items-center shadow-2xl">
              <div className="pl-4 pr-3 text-neutral-500">
                <Search className="w-5 h-5" />
              </div>
              <input 
                type="text" 
                placeholder="Who's playing tonight?" 
                className="w-full bg-transparent border-none outline-none text-neutral-200 placeholder-neutral-600 font-light text-lg h-12"
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
              />
              <button className="bg-neutral-100 hover:bg-white text-black px-6 h-12 rounded-xl text-sm font-medium transition-colors flex items-center gap-2">
                Predict <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Artist Chips */}
          <div className="mt-16 w-full max-w-5xl overflow-hidden">
            <div className="flex flex-wrap justify-center gap-2.5 opacity-60 hover:opacity-100 transition-opacity duration-700">
              {artists.map((artist, i) => (
                <div 
                  key={artist} 
                  className="px-4 py-2 rounded-full border border-neutral-800 text-xs font-mono text-neutral-400 hover:text-white hover:border-neutral-600 cursor-pointer transition-all bg-neutral-900/30 backdrop-blur-sm"
                >
                  {artist}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="relative z-10 py-32 px-6 bg-[#050505] border-t border-neutral-900">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row gap-20">
            <div className="md:w-1/3">
              <h2 className="text-3xl font-light text-white mb-4">The Architecture<br/>of a Show</h2>
              <p className="text-neutral-500 font-light leading-relaxed mb-8">
                We don't just guess. We analyze millions of historical data points to build the definitive roadmap for your night.
              </p>
              <button className="group flex items-center gap-3 text-amber-500 font-mono text-xs tracking-widest uppercase hover:text-amber-400 transition-colors">
                Read the methodology 
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            
            <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-16">
              {features.map((feature, idx) => (
                <div key={idx} className="group cursor-default">
                  <div className="mb-5 p-3 rounded-2xl bg-neutral-900/50 inline-flex border border-neutral-800/50 group-hover:border-amber-500/30 transition-colors">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-medium text-white mb-2">{feature.title}</h3>
                  <p className="text-neutral-400 font-light leading-relaxed text-sm">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Marquee Ticker */}
      <div className="fixed bottom-0 w-full bg-amber-500 text-black py-3 overflow-hidden z-50">
        <div className="whitespace-nowrap flex font-mono text-[10px] tracking-[0.3em] font-semibold w-[200%] animate-ticker">
          <div className="w-1/2 flex justify-around">
            <span>PREDICT YOUR SETLIST</span>
            <span>·</span>
            <span>SYNC YOUR LYRICS</span>
            <span>·</span>
            <span>MAP THE ENERGY</span>
            <span>·</span>
            <span>OWN THE NIGHT</span>
            <span>·</span>
          </div>
          <div className="w-1/2 flex justify-around">
            <span>PREDICT YOUR SETLIST</span>
            <span>·</span>
            <span>SYNC YOUR LYRICS</span>
            <span>·</span>
            <span>MAP THE ENERGY</span>
            <span>·</span>
            <span>OWN THE NIGHT</span>
            <span>·</span>
          </div>
        </div>
      </div>
      
      {/* Bottom padding for ticker */}
      <div className="h-10"></div>
    </div>
  );
}

function MusicIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

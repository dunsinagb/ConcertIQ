import { useState } from 'react';
import { Search, Map, Music, Mic2, Star } from 'lucide-react';

const CHIP_COLORS = ["#F5A623", "#FF2D78", "#8B5CF6"];
const ARTISTS = [
  "Taylor Swift","Billie Eilish","The Weeknd","Kendrick Lamar",
  "Coldplay","Arctic Monkeys","Olivia Rodrigo","Harry Styles","Bad Bunny","Radiohead",
];
const FEATURES = [
  { label: "PREDICT SETLIST", icon: Music },
  { label: "SYNC LYRICS",     icon: Mic2  },
  { label: "ENERGY MAP",      icon: Map   },
  { label: "PREP SCORE",      icon: Star  },
];

export function FestivalStage() {
  const [search, setSearch] = useState("");

  return (
    <div style={{ minHeight:"100vh", background:"#050505", color:"#fff", overflowX:"hidden", fontFamily:"Inter,sans-serif", position:"relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;600;900&display=swap');
        .fest-display { font-family: 'Bebas Neue', cursive; }
        @keyframes fest-ticker { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        .fest-ticker { animation: fest-ticker 20s linear infinite; }
        @keyframes fest-float { 0%,100%{transform:translateY(0) rotate(-2deg)} 50%{transform:translateY(-10px) rotate(2deg)} }
        .fest-float { animation: fest-float 6s ease-in-out infinite; }
        @keyframes fest-beam {
          0%,100%{ opacity:0.12; transform:rotate(-12deg) scaleX(1)   }
          50%    { opacity:0.22; transform:rotate(-10deg) scaleX(1.05) }
        }
        .fest-beam { animation: fest-beam 4s ease-in-out infinite; }
      `}</style>

      {/* Spotlight beams */}
      <div style={{ position:"absolute", inset:0, pointerEvents:"none", overflow:"hidden", zIndex:0 }}>
        {[{left:"12%",color:"#F5A623",delay:"0s"},{left:"48%",color:"#8B5CF6",delay:"1.5s"},{left:"78%",color:"#FF2D78",delay:"0.8s"}].map((b,i) => (
          <div key={i} className="fest-beam" style={{
            position:"absolute", top:"-5%", left:b.left,
            width:180, height:"75vh",
            background:`linear-gradient(180deg,${b.color}28 0%,transparent 100%)`,
            clipPath:"polygon(30% 0%,70% 0%,100% 100%,0% 100%)",
            animationDelay:b.delay,
          }} />
        ))}
        <div style={{ position:"absolute", bottom:0, left:0, right:0, height:200, background:"linear-gradient(0deg,rgba(245,166,35,0.07) 0%,transparent 100%)" }} />
      </div>

      {/* Background concert photo */}
      <div style={{ position:"absolute", inset:0, zIndex:0 }}>
        <img src="/__mockup/images/concert-bg.png" alt="" style={{ width:"100%", height:"100%", objectFit:"cover", opacity:0.45, mixBlendMode:"screen" }} />
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(180deg,rgba(8,8,15,0.5) 0%,rgba(8,8,15,0.85) 60%,#050505 100%)" }} />
      </div>

      <div style={{ position:"relative", zIndex:10, display:"flex", flexDirection:"column", alignItems:"center", padding:"4rem 1.5rem 7rem", maxWidth:960, margin:"0 auto" }}>

        {/* Top label */}
        <div style={{ fontFamily:"monospace", fontSize:10, letterSpacing:"0.4em", textTransform:"uppercase", color:"rgba(255,255,255,0.35)", marginBottom:32, display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ width:32, height:1, background:"rgba(255,255,255,0.15)", display:"inline-block" }} />
          DOORS OPEN · ALL AGES · GENERAL ADMISSION
          <span style={{ width:32, height:1, background:"rgba(255,255,255,0.15)", display:"inline-block" }} />
        </div>

        {/* LOGO — layered glitch effect */}
        <div style={{ position:"relative", display:"inline-block", marginBottom:8, textAlign:"center" }}>
          <div className="fest-display" style={{ fontSize:"clamp(72px,15vw,160px)", lineHeight:0.9, letterSpacing:2, background:"linear-gradient(135deg,#F5A623,#FF2D78,#8B5CF6)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text", transform:"rotate(-2deg)", display:"inline-block" }}>
            CONCERTIQ
          </div>
          <div className="fest-display" style={{ fontSize:"clamp(72px,15vw,160px)", lineHeight:0.9, letterSpacing:2, color:"#FF2D78", position:"absolute", top:4, left:4, opacity:0.55, mixBlendMode:"screen", filter:"blur(2px)", pointerEvents:"none" }}>
            CONCERTIQ
          </div>
          <div className="fest-display" style={{ fontSize:"clamp(72px,15vw,160px)", lineHeight:0.9, letterSpacing:2, color:"#8B5CF6", position:"absolute", top:-4, left:-4, opacity:0.45, mixBlendMode:"screen", pointerEvents:"none" }}>
            CONCERTIQ
          </div>
        </div>

        {/* Tagline pill */}
        <div className="fest-float" style={{ background:"#F5A623", color:"#08080F", padding:"6px 20px", borderRadius:99, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", fontSize:13, boxShadow:"4px 4px 0px #FF2D78", transform:"rotate(1.5deg)", marginBottom:40 }}>
          The Backstage Pass You Never Had
        </div>

        {/* Search bar */}
        <div style={{ width:"100%", maxWidth:640, marginBottom:48 }}>
          <div style={{ display:"flex", gap:8, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:16, padding:8, boxShadow:"0 0 40px rgba(139,92,246,0.25)" }}>
            <div style={{ position:"relative", flex:1, display:"flex", alignItems:"center" }}>
              <Search style={{ position:"absolute", left:16, width:20, height:20, color:"rgba(255,255,255,0.35)" }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Who's playing tonight?"
                style={{ width:"100%", background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:20, fontWeight:600, padding:"14px 16px 14px 48px", fontFamily:"inherit" }}
              />
            </div>
            <button style={{ background:"linear-gradient(135deg,#FF2D78,#F5A623)", color:"#fff", border:"none", borderRadius:10, padding:"12px 28px", fontFamily:"Bebas Neue,cursive", fontSize:22, letterSpacing:2, cursor:"pointer", boxShadow:"0 0 20px rgba(255,45,120,0.4)" }}>
              SCAN
            </button>
          </div>
        </div>

        {/* Artist chips — scattered rotation */}
        <div style={{ display:"flex", flexWrap:"wrap", justifyContent:"center", gap:10, maxWidth:720, marginBottom:56 }}>
          {ARTISTS.map((name, i) => {
            const c = CHIP_COLORS[i % CHIP_COLORS.length];
            const rot = ((i % 5) - 2) * 1.5;
            return (
              <button key={name} style={{ padding:"8px 18px", borderRadius:99, border:"1px solid rgba(255,255,255,0.18)", background:"rgba(255,255,255,0.04)", color:"rgba(255,255,255,0.8)", fontSize:13, fontWeight:600, cursor:"pointer", transform:"rotate(" + rot + "deg)", fontFamily:"inherit", transition:"all 0.2s" }}
                onMouseEnter={e => { (e.target as HTMLElement).style.background = c + "22"; (e.target as HTMLElement).style.borderColor = c; (e.target as HTMLElement).style.color = c; }}
                onMouseLeave={e => { (e.target as HTMLElement).style.background = "rgba(255,255,255,0.04)"; (e.target as HTMLElement).style.borderColor = "rgba(255,255,255,0.18)"; (e.target as HTMLElement).style.color = "rgba(255,255,255,0.8)"; }}>
                {name}
              </button>
            );
          })}
        </div>

        {/* Feature callouts */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, width:"100%" }}>
          {FEATURES.map(({ label, icon: Icon }, i) => {
            const c = CHIP_COLORS[i % CHIP_COLORS.length];
            return (
              <div key={label} style={{ background:"#111", border:"1px solid rgba(255,255,255,0.08)", borderRadius:16, padding:24, textAlign:"center", cursor:"pointer", transition:"border-color 0.2s" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = c + "66"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"; }}>
                <div style={{ width:52, height:52, borderRadius:999, border:"2px solid " + c, color:c, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 12px", boxShadow:"0 0 16px " + c + "33" }}>
                  <Icon style={{ width:24, height:24 }} />
                </div>
                <div className="fest-display" style={{ fontSize:20, letterSpacing:1, color:"#fff" }}>{label}</div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Marquee ticker — sticky bottom */}
      <div style={{ position:"fixed", bottom:0, left:0, right:0, background:"#FF2D78", color:"#050505", borderTop:"3px solid #F5A623", overflow:"hidden", zIndex:50, padding:"10px 0" }}>
        <div className="fest-ticker" style={{ display:"flex", whiteSpace:"nowrap", width:"200%" }}>
          {[0,1].map(k => (
            <span key={k} style={{ display:"flex", gap:0 }}>
              {["PREDICT YOUR SETLIST ·","SYNC YOUR LYRICS ·","MAP THE ENERGY ·","OWN THE NIGHT ·"].map(t => (
                <span key={t} className="fest-display" style={{ fontSize:28, letterSpacing:2, marginRight:32 }}>{t}</span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FestivalStage;

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Wind,
  Clock,
  Navigation,
  MapPin,
  Droplets,
  Zap,
  Sparkles,
  X,
  Send,
  Bot,
  Wifi,
  WifiOff,
  Calendar,
  TrendingUp,
  TrendingDown,
  Minus,
  Camera,
  ExternalLink,
  UserCheck,
  UserX,
  Anchor,
  Shirt,
  Layers,
  AlertTriangle,
  ThumbsUp,
  RefreshCw,
  Cpu,
  Map as MapIcon,
  ArrowUp,
  Compass,
  Palette,
  Download,
  Mic,
  Volume2,
  Loader2
} from 'lucide-react';
import {
  ComposedChart,
  Area,
  Line,
  Tooltip,
  ResponsiveContainer,
  YAxis,
  XAxis,
  ReferenceLine,
  Label,
  CartesianGrid
} from 'recharts';

// --- AUDIO UTILS ---
const pcmToWav = (base64PCM) => {
  const binaryString = window.atob(base64PCM);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) { bytes[i] = binaryString.charCodeAt(i); }
  const numChannels = 1; const sampleRate = 24000; const format = 1; const bitDepth = 16;
  const dataLength = bytes.length; const buffer = new ArrayBuffer(44 + dataLength); const view = new DataView(buffer);
  const writeString = (view, offset, string) => { for (let i = 0; i < string.length; i++) { view.setUint8(offset + i, string.charCodeAt(i)); } };
  writeString(view, 0, 'RIFF'); view.setUint32(4, 36 + dataLength, true); writeString(view, 8, 'WAVE'); writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, format, true); view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * numChannels * (bitDepth / 8), true);
  view.setUint16(32, numChannels * (bitDepth / 8), true); view.setUint16(34, bitDepth, true);
  writeString(view, 36, 'data'); view.setUint32(40, dataLength, true);
  const pcmData = new Uint8Array(buffer, 44); pcmData.set(bytes);
  return new Blob([buffer], { type: 'audio/wav' });
};

// --- SKELETON COMPONENT ---
const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-white/10 rounded ${className}`}></div>
);

const OstiaFutureGlass = () => {
  const apiKey = "";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true); // loading ora gestisce solo lo stato dei dati, non blocca la UI
  const [isLive, setIsLive] = useState(false);
  const [selectedDay, setSelectedDay] = useState('today');
  const [camTimestamp, setCamTimestamp] = useState(Date.now());
  const [isLocalAI, setIsLocalAI] = useState(false);

  // --- ART STATES ---
  const [showArtModal, setShowArtModal] = useState(false);
  const [artImage, setArtImage] = useState(null);
  const [artLoading, setArtLoading] = useState(false);
  const [artStyle, setArtStyle] = useState("");

  const gradientId = "chartGradientFixed";
  const dateOptions = { weekday: 'short', day: 'numeric', month: 'short' };
  const todayDate = new Date().toLocaleDateString('it-IT', dateOptions).toUpperCase();
  const tomorrowDate = new Date(new Date().setDate(new Date().getDate() + 1)).toLocaleDateString('it-IT', dateOptions).toUpperCase();
  const currentHourStr = useMemo(() => new Date().getHours() + ':00', []);

  // --- ORACLE STATES ---
  const [showOracle, setShowOracle] = useState(false);
  const [oracleInput, setOracleInput] = useState('');
  const [oracleResponse, setOracleResponse] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => setCamTimestamp(Date.now()), 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (showOracle && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [showOracle, oracleResponse, isThinking]);

  // --- STILI CSS ---
  const styles = `
    @keyframes drift { 0% { transform: translate(0px, 0px) scale(1); } 33% { transform: translate(30px, -50px) scale(1.1); } 66% { transform: translate(-20px, 20px) scale(0.9); } 100% { transform: translate(0px, 0px) scale(1); } }
    .blob { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.6; z-index: 0; animation: drift 10s infinite ease-in-out; }
    .blob-1 { top: -10%; left: -10%; width: 500px; height: 500px; background: #4f46e5; animation-delay: 0s; }
    .blob-2 { bottom: -20%; right: -10%; width: 400px; height: 400px; background: #06b6d4; animation-delay: -2s; }
    .glass-card { background: rgba(255, 255, 255, 0.03); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid rgba(255, 255, 255, 0.1); box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37); }
    .glass-tab-active { background: rgba(6, 182, 212, 0.15); border: 1px solid rgba(6, 182, 212, 0.4); box-shadow: 0 0 15px rgba(6, 182, 212, 0.2); color: #fff; }
    .glass-tab-inactive { background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.05); color: #94a3b8; }
    .text-glow { text-shadow: 0 0 20px rgba(6,182,212,0.5); }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    .map-filter { filter: grayscale(100%) invert(90%) contrast(120%); transition: filter 0.3s; }
    .map-filter:hover { filter: grayscale(0%); }
  `;

  // ... (Helper functions invariate: getCardinalDirection, getMetricStatus, analyzeWindQuality, getSurfInsights) ...
  const getCardinalDirection = (angle) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return directions[Math.round(angle / 45) % 8];
  };
  const getMetricStatus = (val, type) => {
    if (type === 'period') {
      if (val < 5) return { color: 'text-red-400', bg: 'bg-red-500/20', label: 'CORTO' };
      if (val < 7) return { color: 'text-yellow-400', bg: 'bg-yellow-500/20', label: 'MEDIO' };
      return { color: 'text-emerald-400', bg: 'bg-emerald-500/20', label: 'LUNGO' };
    }
    if (type === 'wind') {
      if (val < 15) return { color: 'text-emerald-400', bg: 'bg-emerald-500/20', label: 'LEGGERO' };
      if (val < 25) return { color: 'text-yellow-400', bg: 'bg-yellow-500/20', label: 'MODERATO' };
      return { color: 'text-red-400', bg: 'bg-red-500/20', label: 'FORTE' };
    }
    if (type === 'temp') {
      if (val < 14) return { color: 'text-cyan-200', bg: 'bg-cyan-500/20', label: 'FREDDA' };
      if (val < 20) return { color: 'text-blue-200', bg: 'bg-blue-500/20', label: 'FRESCA' };
      return { color: 'text-orange-300', bg: 'bg-orange-500/20', label: 'TIEPIDA' };
    }
    return { color: 'text-white', bg: '', label: '' };
  };
  const analyzeWindQuality = (windDeg, waveDeg) => {
    const deg = (windDeg + 360) % 360;
    let status = "CROSS-SHORE"; let color = "text-yellow-400"; let desc = "Vento laterale. Onde leggermente increspate."; let iconRot = 90;
    if (deg >= 0 && deg <= 110) { status = "OFFSHORE (Top!)"; color = "text-emerald-400"; desc = "Vento da terra: liscia l'onda e la tiene aperta. Perfetto per tubi e pareti pulite."; iconRot = 180; }
    else if (deg >= 160 && deg <= 290) { status = "ONSHORE (Disordinato)"; color = "text-red-400"; desc = "Vento dal mare: schiaccia l'onda e crea schiuma (Choppy). Difficile surfare pulito."; iconRot = 0; }
    return { status, color, desc, iconRot };
  };
  const getSurfInsights = (c) => {
    if (!c) return null; // Return null if no data to signal skeleton usage
    let beginnerScore = 0;
    if (c.height <= 0.5) beginnerScore += 10; else if (c.height <= 1.0) beginnerScore += 7; else if (c.height <= 1.5) beginnerScore += 4; else beginnerScore += 1;
    if (c.windSpeed > 25) beginnerScore -= 3;
    let levelLabel = "ADATTO A TUTTI"; let levelColor = "text-green-400"; let LevelIcon = ThumbsUp;
    if (beginnerScore < 4) { levelLabel = "SOLO ESPERTI"; levelColor = "text-red-400"; LevelIcon = AlertTriangle; } else if (beginnerScore < 7) { levelLabel = "INTERMEDIO"; levelColor = "text-yellow-400"; LevelIcon = UserCheck; }
    let board = "Longboard / Foamie"; if (c.height > 1.5) board = "Shortboard Performance"; else if (c.height > 1.0) board = "Fish / Hybrid"; else if (c.height > 0.6) board = "Funboard / Malibu";
    let wetsuit = "3/2mm o Shorty"; if (c.temp < 15) wetsuit = "4/3mm + Calzari"; else if (c.temp < 20) wetsuit = "3/2mm Intera"; else if (c.temp > 24) wetsuit = "Costume / Lycra";
    let paddle = "Facile"; let paddleColor = "text-green-400"; if (c.height > 1.5) { paddle = "Estremo"; paddleColor = "text-red-500"; } else if (c.height > 1.0 && c.period < 6) { paddle = "Faticoso"; paddleColor = "text-orange-400"; } else if (c.height > 1.0) { paddle = "Medio"; paddleColor = "text-yellow-400"; }
    let tip = "Acqua piatta, ottimo per allenare la remata."; if (c.height > 0.5) tip = "Condizioni divertenti. Cerca i picchi meno affollati."; if (c.windSpeed > 20) tip = "Vento forte. Il mare potrebbe essere attivo (Choppy)."; if (c.height > 1.5) tip = "Mare grosso. Non entrare se non sei sicuro.";
    const windAnalysis = analyzeWindQuality(c.windDirDeg);
    return { levelLabel, levelColor, LevelIcon, board, wetsuit, paddle, paddleColor, tip, windAnalysis };
  };

  // --- ART & DATA FETCH ---
  const generateArt = async () => {
    if (!data) return;
    setArtLoading(true); setShowArtModal(true); setArtImage(null);
    const c = data.current;
    const stylesList = ["Oil Painting", "Watercolor", "Cyberpunk", "Vintage Polaroid", "Pixel Art", "Ukiyo-e", "Pencil Sketch"];
    const randomStyle = stylesList[Math.floor(Math.random() * stylesList.length)];
    setArtStyle(randomStyle);
    let waveDesc = "calm sea"; if (c.height > 0.5) waveDesc = "small surfable waves"; if (c.height > 1.0) waveDesc = "energetic sea with waves"; if (c.height > 1.8) waveDesc = "huge stormy waves";
    const prompt = `A beautiful ${randomStyle} of Ostia beach Rome. ${waveDesc}. High quality.`;
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instances: [{ prompt: prompt }], parameters: { sampleCount: 1 } }) });
      const result = await response.json();
      if (result.predictions && result.predictions[0]) setArtImage(`data:image/png;base64,${result.predictions[0].bytesBase64Encoded}`);
    } catch (error) { console.error(error); } finally { setArtLoading(false); }
  };

  const fetchRealData = async () => {
    setLoading(true); // Set loading true but don't block UI render
    try {
      const latSpot = 41.705305; const lonSpot = 12.332087;
      const marineUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=${latSpot}&longitude=${lonSpot}&current=wave_height,wave_direction,wave_period&hourly=wave_height,wave_period,wave_direction&timezone=auto&forecast_days=2`;
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latSpot}&longitude=${lonSpot}&current=temperature_2m,wind_speed_10m,wind_direction_10m&hourly=wind_speed_10m,wind_direction_10m&timezone=auto&forecast_days=2`;
      const [marineRes, weatherRes] = await Promise.all([fetch(marineUrl), fetch(weatherUrl)]);
      if (!marineRes.ok || !weatherRes.ok) throw new Error('Errore API');
      const marineData = await marineRes.json();
      const weatherData = await weatherRes.json();
      const mCurrent = marineData.current;
      const wCurrent = weatherData.current;
      const mHourly = marineData.hourly;
      const wHourly = weatherData.hourly;
      if (mCurrent.wave_height === null) throw new Error('Dati onde nulli');
      const todayPoints = []; const tomorrowPoints = [];
      mHourly.time.forEach((timeStr, i) => {
        const t = new Date(timeStr);
        const windSpeed = wHourly?.wind_speed_10m[i] || 0;
        const windDir = wHourly?.wind_direction_10m[i] || 0;
        const point = { time: t.getHours() + ':00', height: mHourly.wave_height[i] || 0, wind: windSpeed, windDir: windDir };
        if (i < 24) todayPoints.push(point); else if (i < 48) tomorrowPoints.push(point);
      });
      let trend = "STABILE";
      const maxToday = Math.max(...todayPoints.map(p => p.height));
      const maxTomorrow = Math.max(...tomorrowPoints.map(p => p.height));
      if (maxTomorrow > maxToday + 0.2) trend = "IN AUMENTO"; else if (maxTomorrow < maxToday - 0.2) trend = "IN CALO";

      setData({
        current: {
          height: mCurrent.wave_height, period: mCurrent.wave_period || 0, direction: getCardinalDirection(mCurrent.wave_direction), waveDirDeg: mCurrent.wave_direction,
          windSpeed: wCurrent.wind_speed_10m, windDir: getCardinalDirection(wCurrent.wind_direction_10m), windDirDeg: wCurrent.wind_direction_10m,
          temp: wCurrent.temperature_2m, status: mCurrent.wave_height > 1.0 ? "SOLID" : (mCurrent.wave_height < 0.4 ? "FLAT" : "FUN")
        },
        today: todayPoints, tomorrow: tomorrowPoints, trend: trend
      });
      setIsLive(true);
    } catch (error) {
      console.warn("Fallback demo:", error);
      setData(generateDemoData()); setIsLive(false);
    } finally {
      setLoading(false);
    }
  };

  const generateDemoData = () => {
    const generateDay = (baseH) => Array.from({ length: 24 }, (_, i) => ({ time: i + ':00', height: parseFloat(Math.max(0.2, baseH + Math.sin(i / 4) * 0.4).toFixed(2)), wind: parseFloat((10 + Math.cos(i / 3) * 5).toFixed(1)), windDir: (220 + i * 5) % 360 }));
    return { current: { height: 0.8, period: 6.5, direction: "SW", waveDirDeg: 225, windSpeed: 12, windDir: "W", windDirDeg: 270, temp: 19, status: "DEMO" }, today: generateDay(0.8), tomorrow: generateDay(1.4), trend: "IN AUMENTO" };
  };

  useEffect(() => { fetchRealData(); }, []);

  // --- ORACLE & SPEECH ---
  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) { alert("Usa Chrome/Safari."); return; }
    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = 'it-IT'; recognition.continuous = false; recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true); recognition.onend = () => setIsListening(false);
    recognition.onresult = (event) => { const transcript = event.results[0][0].transcript; setOracleInput(transcript); callGeminiOracle(transcript, true); };
    recognition.start();
  };

  const speakResponse = async (text) => {
    setIsSpeaking(true);
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: text }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Fenrir" } } } } }) });
      const result = await response.json();
      if (result.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data) {
        const audioBlob = pcmToWav(result.candidates[0].content.parts[0].inlineData.data);
        const audioUrl = URL.createObjectURL(audioBlob);
        if (audioRef.current) { audioRef.current.src = audioUrl; audioRef.current.play(); audioRef.current.onended = () => setIsSpeaking(false); }
      }
    } catch (error) { setIsSpeaking(false); }
  };

  const getLocalResponse = (query) => {
    const q = query.toLowerCase(); const h = data?.current?.height || 0.5; return `Analisi rapida: Onde ${h}m.`;
  };

  const callGeminiOracle = async (promptText = "", shouldSpeak = false) => {
    setIsThinking(true); setOracleResponse(""); setIsLocalAI(false); if (audioRef.current) { audioRef.current.pause(); setIsSpeaking(false); }
    const userQuery = promptText || oracleInput; if (!userQuery) { setIsThinking(false); return; }
    try {
      const systemContext = `Sei 'Er Oracolo', AI di Ostia. Dati: Onde ${data?.current?.height || 0}m. Rispondi in romanesco.`;
      const fullPrompt = `${systemContext}\n\nUtente: ${userQuery}`;
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: fullPrompt }] }] }) });
      const result = await response.json();
      if (result.error) throw new Error("API Error");
      const textResponse = result.candidates?.[0]?.content?.parts?.[0]?.text || "Ao, nun te sento!";
      setOracleResponse(textResponse);
      if (shouldSpeak) speakResponse(textResponse);
    } catch (error) {
      setIsLocalAI(true);
      setTimeout(() => { const localReply = "Ao, er server fa i capricci. Comunque er mare c'è!"; setOracleResponse(localReply); if (shouldSpeak) speakResponse(localReply); }, 500);
    }
    finally { if (apiKey) setIsThinking(false); else setTimeout(() => setIsThinking(false), 600); setOracleInput(""); }
  };

  const handleQuickAction = (action) => {
    let prompt = ""; switch (action) { case 'board': prompt = "Che tavola pijo oggi?"; break; case 'tomorrow': prompt = "Com'è domani?"; break; default: prompt = "Analisi spot."; }
    callGeminiOracle(prompt, false);
  };

  // --- RENDER HELPERS ---
  const current = data?.current;
  const today = data?.today || [];
  const tomorrow = data?.tomorrow || [];
  const displayData = selectedDay === 'today' ? today : tomorrow;
  const maxDisplayHeight = displayData.length > 0 ? Math.max(...displayData.map(d => d.height)) : 0;
  const insights = current ? getSurfInsights(current) : null;
  const windStatus = current ? getMetricStatus(current.windSpeed, 'wind') : {};
  const periodStatus = current ? getMetricStatus(current.period, 'period') : {};
  const tempStatus = current ? getMetricStatus(current.temp, 'temp') : {};

  return (
    <div className="min-h-screen bg-black text-white font-sans overflow-x-hidden relative selection:bg-cyan-500/30">
      <style>{styles}</style>
      <div className="fixed inset-0 overflow-hidden pointer-events-none"><div className="blob blob-1"></div><div className="blob blob-2"></div><div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div></div>

      <div className={`relative z-10 max-w-md mx-auto min-h-screen flex flex-col p-6 transition-all duration-500 ${showOracle ? 'blur-sm scale-95 opacity-50' : ''}`}>

        {/* HEADER */}
        <header className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">OSTIA<span className="text-cyan-400">.OS</span></h1>
            <div className="flex items-center gap-2 text-[10px] tracking-[0.2em] text-cyan-200/70 mt-1">{loading ? <span className="animate-pulse">SCANNING...</span> : (isLive ? <><Calendar size={10} />{todayDate}</> : <><WifiOff size={10} /> SIMULATION</>)}</div>
          </div>
          <div className="flex gap-2">
            <button onClick={generateArt} disabled={loading} className="glass-card p-3 rounded-full hover:bg-purple-500/20 transition-all relative group disabled:opacity-50"><Palette size={20} className="text-purple-400" /></button>
            <button onClick={() => setShowOracle(true)} disabled={loading} className="glass-card p-3 rounded-full hover:bg-cyan-500/20 transition-all relative group disabled:opacity-50"><Sparkles size={20} className="text-cyan-400 animate-pulse" /></button>
          </div>
        </header>

        {/* MAIN STATS WITH SKELETONS */}
        <section className="mb-6">
          <div className={`glass-card rounded-[2.5rem] p-6 relative overflow-hidden ${!loading && !isLive ? 'border-orange-500/30' : ''}`}>
            {loading ? (
              <div className="animate-pulse space-y-4">
                <div className="flex justify-between"><div className="h-3 w-24 bg-white/10 rounded"></div><div className="h-4 w-12 bg-white/10 rounded"></div></div>
                <div className="h-16 w-32 bg-white/10 rounded"></div>
                <div className="grid grid-cols-3 gap-4 pt-4"><div className="h-10 bg-white/10 rounded"></div><div className="h-10 bg-white/10 rounded"></div><div className="h-10 bg-white/10 rounded"></div></div>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-start mb-2"><span className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase">Current Status</span><span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${isLive ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' : 'bg-orange-500/20 text-orange-300 border-orange-500/30'}`}>{isLive ? 'LIVE' : 'DEMO'}</span></div>
                <div className="flex items-baseline"><span className={`text-7xl font-black tracking-tighter text-glow ${isLive ? 'text-white' : 'text-orange-50'}`}>{current.height?.toFixed(1)}</span><span className="text-xl font-light text-slate-400 ml-2">m</span></div>
                <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-white/10">
                  <div className="text-center"><div className={`flex justify-center mb-1 ${windStatus.color}`}><Wind size={16} /></div><div className={`text-sm font-bold ${windStatus.color}`}>{current.windSpeed}</div><div className="text-[8px] text-slate-500 uppercase">kph {current.windDir}</div><div className={`text-[8px] font-bold mt-1 ${windStatus.color}`}>{windStatus.label}</div></div>
                  <div className="text-center border-l border-white/10"><div className={`flex justify-center mb-1 ${periodStatus.color}`}><Clock size={16} /></div><div className={`text-sm font-bold ${periodStatus.color}`}>{current.period}s</div><div className="text-[8px] text-slate-500 uppercase">Period</div><div className={`text-[8px] font-bold mt-1 ${periodStatus.color}`}>{periodStatus.label}</div></div>
                  <div className="text-center border-l border-white/10"><div className={`flex justify-center mb-1 ${tempStatus.color}`}><Droplets size={16} /></div><div className={`text-sm font-bold ${tempStatus.color}`}>{current.temp}°</div><div className="text-[8px] text-slate-500 uppercase">Water</div><div className={`text-[8px] font-bold mt-1 ${tempStatus.color}`}>{tempStatus.label}</div></div>
                </div>
              </>
            )}
          </div>
        </section>

        {/* WIND ANALYSIS SKELETON */}
        <section className="mb-6">
          <div className="glass-card p-4 rounded-2xl">
            {loading ? (
              <div className="animate-pulse flex gap-4">
                <div className="w-16 h-16 bg-white/10 rounded-full"></div>
                <div className="flex-1 space-y-2 pt-2"><div className="h-3 w-3/4 bg-white/10 rounded"></div><div className="h-3 w-1/2 bg-white/10 rounded"></div></div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-3"><span className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase flex items-center gap-2"><Compass size={12} /> Analisi Vento</span><span className={`text-[10px] font-bold ${insights.windAnalysis.color} uppercase`}>{insights.windAnalysis.status}</span></div>
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 bg-black/20 rounded-full border border-white/10 flex items-center justify-center">
                    <div className="absolute w-full h-full flex items-center justify-center" style={{ transform: `rotate(${current.waveDirDeg}deg)` }}><ArrowUp size={16} className="text-cyan-400 mb-8" /><div className="absolute top-0 text-[8px] text-cyan-400 font-bold">SWELL</div></div>
                    <div className="absolute w-full h-full flex items-center justify-center" style={{ transform: `rotate(${current.windDirDeg}deg)` }}><ArrowUp size={16} className="text-orange-400 mb-8" /><div className="absolute top-0 text-[8px] text-orange-400 font-bold">WIND</div></div>
                    <div className="w-2 h-2 bg-white rounded-full z-10"></div>
                  </div>
                  <div className="flex-1"><p className="text-xs text-slate-300 leading-tight mb-2">{insights.windAnalysis.desc}</p><div className="flex gap-2"><div className="flex items-center gap-1"><div className="w-2 h-2 bg-emerald-400 rounded-full"></div><span className="text-[9px] text-slate-500">Offshore</span></div><div className="flex items-center gap-1"><div className="w-2 h-2 bg-red-400 rounded-full"></div><span className="text-[9px] text-slate-500">Onshore</span></div></div></div>
                </div>
              </>
            )}
          </div>
        </section>

        {/* COACH SECTION SKELETON */}
        <section className="mb-6">
          {loading ? (
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="col-span-2 h-20" /><Skeleton className="col-span-2 h-12" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="glass-card p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-1 relative overflow-hidden">
                <div className={`absolute inset-0 opacity-10 ${insights.levelLabel === "SOLO ESPERTI" ? 'bg-red-500' : 'bg-green-500'}`}></div>
                <insights.LevelIcon size={20} className={`mb-1 ${insights.levelColor}`} /><span className="text-[9px] text-slate-400 uppercase tracking-wider">Livello</span><span className={`text-xs font-black ${insights.levelColor}`}>{insights.levelLabel}</span>
              </div>
              <div className="glass-card p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-1">
                <Anchor size={20} className={`mb-1 ${insights.paddleColor}`} /><span className="text-[9px] text-slate-400 uppercase tracking-wider">Paddle Out</span><span className="text-xs font-bold text-white">{insights.paddle}</span>
              </div>
              <div className="col-span-2 glass-card p-4 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3"><div className="bg-white/5 p-2 rounded-full"><Layers size={18} className="text-cyan-300" /></div><div><p className="text-[9px] text-slate-400 uppercase">Tavola Ideale</p><p className="text-sm font-bold text-white">{insights.board}</p></div></div>
                <div className="flex items-center gap-3 text-right"><div><p className="text-[9px] text-slate-400 uppercase">Muta</p><p className="text-sm font-bold text-white">{insights.wetsuit}</p></div><div className="bg-white/5 p-2 rounded-full"><Shirt size={18} className="text-purple-300" /></div></div>
              </div>
              <div className="col-span-2 bg-cyan-900/20 border border-cyan-500/20 p-3 rounded-xl text-xs text-cyan-100 text-center leading-relaxed">💡 <strong>Tip:</strong> {insights.tip}</div>
            </div>
          )}
        </section>

        {/* FORECAST CHART (COMBO) */}
        <section className="flex-1 flex flex-col">
          <div className="flex bg-white/5 p-1 rounded-full mb-4 backdrop-blur-md border border-white/10">
            <button onClick={() => setSelectedDay('today')} className={`flex-1 py-2 rounded-full text-xs font-bold tracking-widest transition-all duration-300 ${selectedDay === 'today' ? 'glass-tab-active' : 'glass-tab-inactive'}`}>OGGI</button>
            <button onClick={() => setSelectedDay('tomorrow')} className={`flex-1 py-2 rounded-full text-xs font-bold tracking-widest transition-all duration-300 ${selectedDay === 'tomorrow' ? 'glass-tab-active' : 'glass-tab-inactive'}`}>DOMANI</button>
          </div>

          <div className="glass-card rounded-3xl p-1 h-64 w-full relative overflow-hidden flex flex-col justify-end">
            {loading ? (
              <div className="w-full h-full flex items-center justify-center"><Skeleton className="w-11/12 h-4/5" /></div>
            ) : (
              <>
                <div className="absolute top-4 left-6 z-10"><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{selectedDay === 'today' ? todayDate : tomorrowDate}</span><span className="text-lg font-bold text-white block">Max: {maxDisplayHeight.toFixed(1)}m</span></div>
                <div className="absolute top-4 right-6 z-10 flex items-center gap-3"><div className="flex items-center gap-1"><div className="w-2 h-2 bg-cyan-400 rounded-full"></div><span className="text-[8px] text-slate-400 uppercase">Onde (m)</span></div><div className="flex items-center gap-1"><div className="w-2 h-1 bg-orange-400"></div><span className="text-[8px] text-slate-400 uppercase">Vento (km/h)</span></div></div>
                <ResponsiveContainer width="100%" height="100%" key={selectedDay}>
                  <ComposedChart data={displayData} margin={{ top: 50, right: 10, left: 10, bottom: 0 }}>
                    <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={selectedDay === 'today' ? "#22d3ee" : "#a855f7"} stopOpacity={0.5} /><stop offset="100%" stopColor={selectedDay === 'today' ? "#22d3ee" : "#a855f7"} stopOpacity={0} /></linearGradient></defs>
                    <Tooltip content={({ active, payload, label }) => active && payload && payload.length ? (<div className="bg-slate-900/90 border border-white/20 p-2 rounded-lg backdrop-blur-md"><p className="text-slate-400 text-[10px] font-bold mb-1">ORE {label}</p><div className="flex gap-4 items-center"><div><span className="text-[9px] text-slate-500 uppercase block">Onda</span><span className="text-white text-sm font-bold">{payload[0].value}m</span></div>{payload[1] && <div><span className="text-[9px] text-slate-500 uppercase block">Vento</span><div className="flex items-center gap-1"><span className="text-orange-400 text-sm font-bold">{payload[1].value}</span><ArrowUp size={12} className="text-orange-400" style={{ transform: `rotate(${payload[1].payload.windDir}deg)` }} /></div></div>}</div></div>) : null} />
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} interval={3} dy={-10} />
                    <YAxis yAxisId="left" hide domain={[0, 'auto']} /><YAxis yAxisId="right" orientation="right" hide domain={[0, 'auto']} />
                    <Area yAxisId="left" type="monotone" dataKey="height" stroke={selectedDay === 'today' ? "#22d3ee" : "#a855f7"} strokeWidth={3} fill={`url(#${gradientId})`} animationDuration={800} />
                    <Line yAxisId="right" type="monotone" dataKey="wind" stroke="#fb923c" strokeWidth={3} dot={false} strokeDasharray="4 4" animationDuration={800} opacity={0.9} />
                    {selectedDay === 'today' && (<ReferenceLine yAxisId="left" x={currentHourStr} stroke="rgba(255,255,255,0.5)" strokeDasharray="3 3"><Label value="ORA" position="top" offset={10} fill="#fff" fontSize={10} fontWeight="bold" /></ReferenceLine>)}
                  </ComposedChart>
                </ResponsiveContainer>
              </>
            )}
          </div>
        </section>

        {/* WEBCAM & MAP (STATIC, NO SKELETON) */}
        <section className="mt-6 mb-6">
          <div className="glass-card p-4 rounded-3xl relative overflow-hidden group">
            <div className="flex justify-between items-center mb-3"><div className="flex items-center gap-2"><span className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase flex items-center gap-2"><Camera size={12} /> Live Cam</span><span className="flex items-center gap-1 bg-red-500/20 px-2 py-0.5 rounded-full border border-red-500/30"><div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div><span className="text-[8px] font-bold text-red-400">AUTO-UPDATE 5s</span></span></div></div>
            <a href="https://www.skylinewebcams.com/it/webcam/italia/lazio/roma/lido-ostia.html" target="_blank" rel="noopener noreferrer" className="block relative rounded-2xl overflow-hidden border border-white/10"><img src={`https://embed.skylinewebcams.com/img/13.jpg?t=${camTimestamp}`} alt="Lido di Ostia Live Webcam" className="w-full h-40 object-cover opacity-90 transition-opacity duration-500" /><div className="absolute bottom-2 right-2"><div className="bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-[9px] text-white/80 flex items-center gap-1"><ExternalLink size={8} /> Full Stream</div></div></a>
          </div>
        </section>
        <section className="mt-6 mb-6"><div className="glass-card p-0 rounded-3xl relative overflow-hidden h-48 border border-white/10"><div className="absolute top-3 left-3 z-10 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 flex items-center gap-2"><MapPin size={10} className="text-cyan-400" /><span className="text-[9px] font-bold text-white tracking-wider">SPOT LOCATION</span></div><iframe width="100%" height="100%" frameBorder="0" scrolling="no" marginHeight="0" marginWidth="0" className="map-filter opacity-80 hover:opacity-100 transition-opacity" src="https://www.openstreetmap.org/export/embed.html?bbox=12.292,41.665,12.372,41.745&layer=mapnik&marker=41.705305,12.332087"></iframe><div className="absolute bottom-0 w-full bg-gradient-to-t from-black to-transparent h-16 pointer-events-none"></div><div className="absolute bottom-3 left-0 w-full text-center"><span className="text-[8px] font-mono text-slate-400">LAT: 41.705 • LON: 12.332</span></div></div></section>
        <footer className="mt-6 text-center"><p className="text-[8px] tracking-[0.4em] text-slate-600 uppercase">DESIGNED FOR OSTIA // 2077</p></footer>
      </div>

      {/* ART MODAL */}
      {showArtModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={() => setShowArtModal(false)}></div>
          <div className="relative w-full max-w-md bg-slate-900 border border-purple-500/30 rounded-3xl overflow-hidden flex flex-col shadow-2xl z-[201] animate-in zoom-in duration-300">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-purple-900/40 to-transparent"><div className="flex items-center gap-2"><Palette size={20} className="text-purple-400" /><span className="font-bold tracking-widest text-sm text-white">ART GENERATOR</span></div><button onClick={() => setShowArtModal(false)}><X size={20} className="text-slate-400" /></button></div>
            <div className="p-6 flex flex-col items-center justify-center min-h-[300px]">
              {artLoading ? (
                <div className="flex flex-col items-center gap-4 animate-pulse"><div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div><p className="text-xs font-bold text-purple-400 uppercase tracking-widest">CREATING MASTERPIECE...</p></div>
              ) : artImage ? (
                <div className="w-full flex flex-col gap-4"><div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-lg border border-white/10"><img src={artImage} alt="Generated Art" className="w-full h-full object-cover" /><div className="absolute bottom-0 w-full bg-black/60 p-2 text-center backdrop-blur-sm"><span className="text-[10px] text-white uppercase tracking-widest">Style: {artStyle}</span></div></div></div>
              ) : <p className="text-red-400 text-xs">Errore generazione.</p>}
            </div>
            {artImage && <div className="p-4 border-t border-white/10 bg-black/40 flex justify-center"><a href={artImage} download="ostia_art.png" className="flex items-center gap-2 bg-white text-black px-6 py-2 rounded-full font-bold text-xs hover:bg-slate-200 transition-colors"><Download size={14} /> SAVE IMAGE</a></div>}
          </div>
        </div>
      )}

      {/* ORACLE MODAL */}
      {showOracle && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowOracle(false)}></div>
          <div className="relative w-full max-w-md bg-slate-900 border border-cyan-500/30 rounded-3xl overflow-hidden flex flex-col shadow-2xl z-[101]">
            <audio ref={audioRef} className="hidden" />
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-cyan-900/40 to-transparent">
              <div className="flex items-center gap-2"><Bot size={20} className="text-cyan-400" /><span className="font-bold tracking-widest text-sm text-white">ER ORACOLO</span></div>
              <button onClick={() => setShowOracle(false)}><X size={20} className="text-slate-400" /></button>
            </div>
            <div className="p-4 min-h-[150px] flex flex-col gap-3 bg-slate-900/50">
              <div className="bg-white/5 p-3 rounded-2xl rounded-tl-none max-w-[90%] border border-white/5 self-start">
                <p className="text-sm text-slate-200">Ahò! Er mare è <span className="text-cyan-400 font-bold">{insights?.levelLabel || "..."}</span>. Che te serve?</p>
              </div>
              {!isThinking && !oracleResponse && (
                <div className="flex gap-2 mt-2">
                  <button onClick={() => handleQuickAction('board')} className="bg-cyan-500/10 border border-cyan-500/30 p-2 rounded-xl text-xs text-cyan-200 flex-1 hover:bg-cyan-500/20 transition-colors">🏄‍♂️ Che tavola pijo?</button>
                  <button onClick={() => handleQuickAction('tomorrow')} className="bg-purple-500/10 border border-purple-500/30 p-2 rounded-xl text-xs text-purple-200 flex-1 hover:bg-purple-500/20 transition-colors">📅 E domani?</button>
                </div>
              )}
              {oracleResponse && (
                <div className={`p-3 rounded-2xl max-w-[90%] border self-start text-sm text-cyan-100 shadow-lg ${isLocalAI ? 'bg-slate-800/80 border-slate-600' : 'bg-cyan-950/50 border-cyan-500/30'}`}>
                  {isLocalAI && <div className="flex items-center gap-1 text-[8px] text-orange-400 uppercase tracking-wider mb-1 font-bold"><Cpu size={10} /> Backup Core Active</div>}
                  {oracleResponse}
                </div>
              )}
              {isThinking && <div className="flex items-center gap-2 text-cyan-400 text-xs px-2 animate-pulse"><Loader2 size={12} className="animate-spin" /> <span>Mo ce penso...</span></div>}
              {isSpeaking && <div className="flex items-center gap-2 text-emerald-400 text-xs px-2 animate-pulse"><Volume2 size={12} /> <span>Sto a parlà...</span></div>}
              <div ref={chatEndRef} />
            </div>
            <div className="p-3 border-t border-white/10 flex gap-2 bg-black/60 items-center">
              <input type="text" value={oracleInput} onChange={(e) => setOracleInput(e.target.value)} placeholder="Chiedi all'Oracolo..." className="flex-1 bg-white/5 border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors" onKeyPress={(e) => e.key === 'Enter' && callGeminiOracle()} />
              <button onClick={startListening} className={`p-2 rounded-xl transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`} title="Parla"><Mic size={18} /></button>
              <button onClick={() => callGeminiOracle()} disabled={!oracleInput.trim()} className="bg-cyan-500 text-black p-2 rounded-xl hover:bg-cyan-400 transition-colors disabled:opacity-50"><Send size={18} /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OstiaFutureGlass;
import { useState } from 'react';
import { Activity, ArrowUpRight, BookOpen, BrainCircuit, ChartNoAxesCombined, ChessKnight, CircleDot, Link2, Swords, Target } from 'lucide-react';

type Platform = 'chess.com' | 'lichess';
type Profile = { platform: Platform; username: string; profile_url?: string; ratings?: Record<string, { rating?: number }> };

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export default function App() {
  const [platform, setPlatform] = useState<Platform>('chess.com');
  const [username, setUsername] = useState('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function connect() {
    if (!username.trim()) return;
    setBusy(true); setError(''); setProfile(null);
    try {
      const response = await fetch(`${API}/api/v1/integrations/${platform.replace('.', '')}/${encodeURIComponent(username.trim())}/profile`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail ?? 'No se pudo consultar el perfil.');
      setProfile(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error de conexión con la API.');
    } finally { setBusy(false); }
  }

  return <main className="shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><ChessKnight size={21}/></span> CHESS<span>ELO</span></a><div className="top-status"><i/> MOTOR DE ENTRENAMIENTO</div></header>
    <section className="hero">
      <div className="eyebrow"><span/> TU PROGRESO, CON MÉTODO</div>
      <h1>Deja de jugar por jugar.<br/><em>Empieza a mejorar.</em></h1>
      <p className="intro">Conecta tus partidas, encuentra los patrones que te cuestan puntos Elo y conviértelos en entrenamiento concreto.</p>
      <div className="connect-card">
        <div className="card-heading"><div><span className="section-kicker">01 / CONECTA TUS CUENTAS</span><h2>Tu ajedrez, en un solo lugar.</h2></div><Link2 size={20}/></div>
        <div className="platform-tabs">
          <button className={platform === 'chess.com' ? 'active' : ''} onClick={() => {setPlatform('chess.com');setProfile(null);}}>Chess.com</button>
          <button className={platform === 'lichess' ? 'active' : ''} onClick={() => {setPlatform('lichess');setProfile(null);}}>Lichess</button>
        </div>
        <label htmlFor="username">USUARIO DE {platform.toUpperCase()}</label>
        <div className="input-row"><span>@</span><input id="username" value={username} onChange={e => setUsername(e.target.value)} onKeyDown={e => e.key === 'Enter' && connect()} placeholder="Escribe tu nombre de usuario"/><button onClick={connect} disabled={busy || !username.trim()}>{busy ? 'Conectando…' : 'Conectar'} <ArrowUpRight size={16}/></button></div>
        {error && <p className="error">{error}</p>}
        {profile && <div className="profile-result"><strong>{profile.username}</strong><span>Perfil público localizado en {profile.platform}.</span>{profile.profile_url && <a href={profile.profile_url} target="_blank" rel="noreferrer">Ver perfil <ArrowUpRight size={14}/></a>}</div>}
        <p className="privacy">Conexión inicial mediante perfiles públicos. Nunca compartas tu contraseña.</p>
      </div>
    </section>
    <section className="features">
      <div className="feature"><span><Activity/></span><small>02 / ANÁLISIS</small><h3>Detecta tus patrones</h3><p>Errores recurrentes, oportunidades perdidas y momentos críticos de tus partidas.</p></div>
      <div className="feature"><span><BrainCircuit/></span><small>03 / ENTRENAMIENTO</small><h3>Practica con intención</h3><p>Ejercicios enfocados en tus debilidades reales, no tácticas aleatorias.</p></div>
      <div className="feature"><span><ChartNoAxesCombined/></span><small>04 / EVOLUCIÓN</small><h3>Mide tu progreso</h3><p>Historial de Elo, resultados y evolución por ritmo de juego.</p></div>
    </section>
    <section className="roadmap"><div><span className="section-kicker">EL MÉTODO</span><h2>Una mejora que puedes medir.</h2></div><div className="roadmap-items"><span><Swords/> Partidas</span><b>→</b><span><Target/> Patrones</span><b>→</b><span><BookOpen/> Práctica</span><b>→</b><span><CircleDot/> Progreso</span></div></section>
    <footer><span>CHESS ELO COACH</span><span>HECHO PARA PENSAR MEJOR.</span></footer>
  </main>;
}

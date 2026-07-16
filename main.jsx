import { useState, useEffect, useCallback } from "react";
import { Treemap, ResponsiveContainer } from "recharts";
import { Compass, TrendingUp, TrendingDown, Sparkles, ShieldAlert, Loader2, Home, PieChart, Calculator, Wand2 } from "lucide-react";

const MARCA = "MERIDIANO";

// Universo amplio: acciones diversificadas + oro + petróleo + cripto.
// Reemplacen/ajusten esta lista con lo que definan en Finviz.
const UNIVERSO = [
  "NVDA", "AAPL", "MSFT", "GOOGL", "AMZN", "META", "AVGO", "AMD", "INTC", "CSCO", "CRM", "ORCL",
  "JPM", "BAC", "GS", "MS", "V", "MA", "AXP", "WFC", "C", "CIB",
  "XOM", "CVX", "EC", "VLO", "OIL",
  "JNJ", "LLY", "ABBV", "MRK", "PFE",
  "WMT", "COST", "HD", "KO", "PG", "MCD",
  "TSLA", "CAT", "GE", "BA",
  "GLD", "BTC", "ETH",
];

const TREEMAP_DATA = [
  {
    name: "Tecnología",
    children: [
      { name: "NVDA", size: 45, change: 4.06 },
      { name: "AAPL", size: 38, change: -0.77 },
      { name: "MSFT", size: 36, change: -1.55 },
      { name: "GOOGL", size: 30, change: 1.99 },
      { name: "AMZN", size: 28, change: 0.07 },
      { name: "META", size: 22, change: 0.66 },
      { name: "AVGO", size: 18, change: 1.32 },
      { name: "AMD", size: 10, change: 2.57 },
      { name: "INTC", size: 8, change: 4.50 },
      { name: "CSCO", size: 7, change: -1.81 },
      { name: "CRM", size: 6, change: -3.20 },
      { name: "ORCL", size: 9, change: 1.50 },
    ],
  },
  {
    name: "Financiero",
    children: [
      { name: "JPM", size: 20, change: 2.50 },
      { name: "BAC", size: 14, change: 1.88 },
      { name: "GS", size: 12, change: 9.00 },
      { name: "MS", size: 10, change: 2.98 },
      { name: "V", size: 16, change: -0.48 },
      { name: "MA", size: 11, change: 0.06 },
      { name: "AXP", size: 8, change: -1.42 },
      { name: "WFC", size: 9, change: -2.71 },
      { name: "CIB", size: 4, change: -1.16 },
    ],
  },
  {
    name: "Energía",
    children: [
      { name: "XOM", size: 14, change: 0.40 },
      { name: "CVX", size: 10, change: 0.30 },
      { name: "EC", size: 4, change: 0.90 },
      { name: "VLO", size: 3, change: 1.20 },
      { name: "OIL", size: 6, change: -0.80 },
    ],
  },
  {
    name: "Salud",
    children: [
      { name: "LLY", size: 15, change: -2.48 },
      { name: "JNJ", size: 10, change: 0.19 },
      { name: "ABBV", size: 9, change: -1.30 },
      { name: "MRK", size: 6, change: -2.62 },
      { name: "PFE", size: 5, change: 0.50 },
    ],
  },
  {
    name: "Consumo",
    children: [
      { name: "WMT", size: 12, change: -0.94 },
      { name: "COST", size: 10, change: -0.51 },
      { name: "HD", size: 9, change: 0.19 },
      { name: "KO", size: 7, change: 0.30 },
      { name: "PG", size: 8, change: -0.10 },
      { name: "MCD", size: 6, change: 0.20 },
    ],
  },
  {
    name: "Industrial",
    children: [
      { name: "TSLA", size: 14, change: 0.36 },
      { name: "CAT", size: 6, change: 0.20 },
      { name: "GE", size: 4, change: 2.25 },
      { name: "BA", size: 3, change: -0.90 },
    ],
  },
];

function ColorTile({ x, y, width, height, depth, name, change }) {
  if (depth === 1) {
    return (
      <g>
        <rect x={x} y={y} width={width} height={height} fill="transparent" stroke="#0A0F1C" strokeWidth={2} />
        {width > 55 && height > 16 && (
          <text x={x + 5} y={y + 13} fontSize={11} fill="#8B94A7" fontFamily="IBM Plex Mono, monospace">{name}</text>
        )}
      </g>
    );
  }
  const c = change ?? 0;
  const intensity = Math.min(Math.abs(c) / 6, 1);
  const bg = c >= 0 ? `rgba(52, 199, 149, ${0.22 + intensity * 0.55})` : `rgba(232, 99, 122, ${0.22 + intensity * 0.55})`;
  const border = c >= 0 ? "#34C795" : "#E8637A";
  const showText = width > 32 && height > 24;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={bg} stroke={border} strokeWidth={0.5} />
      {showText && (
        <>
          <text x={x + width / 2} y={y + height / 2 - 3} textAnchor="middle" fontSize={Math.min(13, width / 6)} fontWeight={600} fill="#EDEFF3" fontFamily="IBM Plex Mono, monospace">{name}</text>
          <text x={x + width / 2} y={y + height / 2 + 12} textAnchor="middle" fontSize={11} fill="#EDEFF3" fontFamily="IBM Plex Mono, monospace">{c >= 0 ? "+" : ""}{c}%</text>
        </>
      )}
    </g>
  );
}

const NOTICIAS = [
  { titular: "Wall Street sube tras dato de inflación de junio más bajo de lo esperado en EE.UU., impulsando tecnológicas y semiconductores.", fuente: "CNBC" },
  { titular: "IBM se desploma tras advertir menores ganancias por debilidad en software e infraestructura; Goldman Sachs supera expectativas del trimestre.", fuente: "CNBC" },
  { titular: "El petróleo sube después de que Trump retirara la exigencia de una tarifa del 20% para el tránsito por el Estrecho de Ormuz.", fuente: "El Financiero" },
  { titular: "El peso mexicano se fortalece frente al dólar tras el dato de inflación más débil de lo previsto en Estados Unidos.", fuente: "El Financiero" },
];

const PORTAFOLIOS = [
  { nombre: "Conservador", riesgo: "Riesgo bajo", riesgoColor: "#34C795", descripcion: "Prioriza estabilidad, con la mayor parte en renta fija y acciones grandes.", activos: "CDT, AAPL, MSFT, oro", partes: [55, 30, 15], colores: ["#1baf7a", "#2a78d6", "#eda100"] },
  { nombre: "Moderado", riesgo: "Riesgo medio", riesgoColor: "#EDA100", descripcion: "Balance entre crecimiento y estabilidad, con algo de exposición a cripto.", activos: "CDT, AAPL, NVDA, CIB, oro, BTC", partes: [25, 40, 20, 15], colores: ["#1baf7a", "#2a78d6", "#eda100", "#4a3aa7"] },
  { nombre: "Agresivo", riesgo: "Riesgo alto", riesgoColor: "#E8637A", descripcion: "Busca mayor crecimiento, con más peso en cripto y acciones de alto movimiento.", activos: "NVDA, EC, oro, BTC, ETH", partes: [15, 10, 75], colores: ["#2a78d6", "#eda100", "#4a3aa7"] },
];

const PORTAFOLIOS_BLOQUEADOS = [
  { nombre: "Tecnológico", riesgo: "Riesgo medio-alto", riesgoColor: "#EDA100", descripcion: "Enfocado en empresas de tecnología grandes y emergentes." },
  { nombre: "Dividendos", riesgo: "Riesgo bajo-medio", riesgoColor: "#34C795", descripcion: "Empresas que reparten utilidades de forma constante." },
  { nombre: "Diversificado global", riesgo: "Riesgo medio", riesgoColor: "#EDA100", descripcion: "Mezcla de mercados y monedas para repartir el riesgo." },
];

const PREGUNTAS = [
  { id: "monto", label: "¿Cuánto quieres invertir? (USD)", type: "number", placeholder: "500" },
  { id: "plazo", label: "¿Por cuántos meses puedes dejar esta plata quieta?", type: "select", options: ["3", "6", "12", "24"] },
  { id: "riesgo", label: "Si el portafolio baja 15% en un mes, ¿qué haces?", type: "select", options: ["Vendo todo, no aguanto la caída", "Me preocupo pero espero", "No me afecta, sigo esperando"] },
  { id: "interes", label: "¿Algún sector que te interese más?", type: "select", options: ["Tecnología", "Finanzas", "Energía", "Sin preferencia"] },
];

export default function AppUnificada() {
  const [tab, setTab] = useState("inicio");

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", background: "#0A0F1C", color: "#EDEFF3", minHeight: "100vh" }}>
      <div style={{ borderBottom: "1px solid #23304A", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Compass size={20} color="#C9A15A" />
          <span style={{ fontSize: 17, fontWeight: 600, letterSpacing: 1 }}>{MARCA}</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, padding: "12px 20px", borderBottom: "1px solid #23304A", overflowX: "auto" }}>
        <NavButton icon={<Home size={14} />} label="Mapa de mercado" active={tab === "inicio"} onClick={() => setTab("inicio")} />
        <NavButton icon={<PieChart size={14} />} label="Portafolios modelo" active={tab === "portafolios"} onClick={() => setTab("portafolios")} />
        <NavButton icon={<Calculator size={14} />} label="Simulador CDT" active={tab === "cdt"} onClick={() => setTab("cdt")} />
        <NavButton icon={<Wand2 size={14} />} label="Arma tu portafolio" active={tab === "motor"} onClick={() => setTab("motor")} />
      </div>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "28px 20px 60px" }}>
        {tab === "inicio" && <SeccionInicio />}
        {tab === "portafolios" && <SeccionPortafolios />}
        {tab === "cdt" && <SeccionCDT />}
        {tab === "motor" && <SeccionMotor />}
      </div>
    </div>
  );
}

function NavButton({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap",
        background: active ? "#111827" : "transparent", color: active ? "#EDEFF3" : "#8B94A7",
        border: active ? "1px solid #23304A" : "1px solid transparent", borderRadius: 4,
        padding: "8px 12px", fontSize: 13, cursor: "pointer",
      }}
    >
      {icon}{label}
    </button>
  );
}

function SeccionInicio() {
  const [crypto, setCrypto] = useState(null);

  const fetchCrypto = useCallback(async () => {
    try {
      const res = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true"
      );
      const data = await res.json();
      setCrypto({
        btc: { price: data.bitcoin.usd, change: data.bitcoin.usd_24h_change },
        eth: { price: data.ethereum.usd, change: data.ethereum.usd_24h_change },
      });
    } catch (e) {
      setCrypto("error");
    }
  }, []);

  useEffect(() => {
    fetchCrypto();
    const i = setInterval(fetchCrypto, 60000);
    return () => clearInterval(i);
  }, [fetchCrypto]);

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 600, margin: "0 0 4px" }}>Mapa de calor de acciones</h1>
      <p style={{ fontSize: 12, color: "#8B94A7", margin: "0 0 12px" }}>Datos de ejemplo de la sesión de hoy, agrupados por sector. Bloque más grande = más peso; más intenso el color = mayor movimiento.</p>

      <div style={{ background: "#111827", border: "1px solid #23304A", borderRadius: 4, padding: 8, height: 420, marginBottom: 24 }}>
        <ResponsiveContainer width="100%" height="100%">
          <Treemap data={TREEMAP_DATA} dataKey="size" stroke="#0A0F1C" content={<ColorTile />} isAnimationActive={false} />
        </ResponsiveContainer>
      </div>

      <h2 style={{ fontSize: 16, fontWeight: 600, margin: "0 0 12px" }}>Cripto y materias primas en vivo</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12, marginBottom: 24 }}>
        <PrecioCard label="BTC / USD" data={crypto?.btc} />
        <PrecioCard label="ETH / USD" data={crypto?.eth} />
        <PrecioCard label="Oro" data={{ price: 2634.2, change: 0.41 }} />
        <PrecioCard label="Petróleo WTI" data={{ price: 78.3, change: -0.9 }} />
      </div>

      <h2 style={{ fontSize: 16, fontWeight: 600, margin: "0 0 12px" }}>Noticias del mercado</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {NOTICIAS.map((n, i) => (
          <div key={i} style={{ background: "#111827", border: "1px solid #23304A", borderRadius: 4, padding: 12 }}>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>{n.titular}</p>
            <p style={{ margin: "6px 0 0", fontSize: 11, color: "#8B94A7" }}>{n.fuente}</p>
          </div>
        ))}
      </div>
      <p style={{ fontSize: 11, color: "#8B94A7", marginTop: 8 }}>
        Noticias de referencia, actualizadas manualmente por ahora. Más adelante se pueden conectar en vivo.
      </p>
    </div>
  );
}

function PrecioCard({ label, data }) {
  return (
    <div style={{ background: "#111827", border: "1px solid #23304A", borderRadius: 4, padding: 14 }}>
      <p style={{ fontSize: 12, color: "#8B94A7", margin: "0 0 4px" }}>{label}</p>
      {data ? (
        <>
          <p style={{ fontSize: 20, margin: 0, fontFamily: "monospace" }}>${data.price?.toLocaleString()}</p>
          <p style={{ fontSize: 12, margin: "4px 0 0", color: data.change >= 0 ? "#34C795" : "#E8637A" }}>
            {data.change >= 0 ? "+" : ""}{data.change?.toFixed(2)}%
          </p>
        </>
      ) : (
        <p style={{ fontSize: 12, color: "#8B94A7" }}>cargando…</p>
      )}
    </div>
  );
}

function SeccionPortafolios() {
  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 600, margin: "0 0 16px" }}>Portafolios modelo</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        {PORTAFOLIOS.map((p) => (
          <div key={p.nombre} style={{ background: "#111827", border: "1px solid #23304A", borderRadius: 8, padding: 16 }}>
            <p style={{ fontSize: 15, fontWeight: 600, margin: "0 0 6px" }}>{p.nombre}</p>
            <span style={{ fontSize: 11, color: p.riesgoColor, border: `1px solid ${p.riesgoColor}`, borderRadius: 4, padding: "2px 8px" }}>{p.riesgo}</span>
            <p style={{ fontSize: 12, color: "#8B94A7", margin: "12px 0 8px" }}>{p.descripcion}</p>
            <div style={{ display: "flex", height: 8, borderRadius: 4, overflow: "hidden", margin: "0 0 8px" }}>
              {p.partes.map((val, i) => (
                <div key={i} style={{ width: `${val}%`, background: p.colores[i] }} />
              ))}
            </div>
            <p style={{ fontSize: 12, color: "#8B94A7", margin: "0 0 12px", filter: "blur(5px)", userSelect: "none" }}>{p.activos}</p>
            <button style={{ width: "100%", background: "#C9A15A", color: "#0A0F1C", border: "none", borderRadius: 4, padding: "8px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
              Desbloquear
            </button>
          </div>
        ))}
      </div>
      <p style={{ fontSize: 11, color: "#8B94A7", margin: "16px 0 24px" }}>
        Composición ilustrativa, punto de partida. No constituye promesa de rendimiento.
      </p>

      <h2 style={{ fontSize: 16, fontWeight: 600, margin: "0 0 12px" }}>Portafolios premium</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        {PORTAFOLIOS_BLOQUEADOS.map((p) => (
          <div key={p.nombre} style={{ background: "#111827", border: "1px solid #23304A", borderRadius: 8, padding: 16, position: "relative" }}>
            <p style={{ fontSize: 15, fontWeight: 600, margin: "0 0 6px" }}>{p.nombre}</p>
            <span style={{ fontSize: 11, color: p.riesgoColor, border: `1px solid ${p.riesgoColor}`, borderRadius: 4, padding: "2px 8px" }}>{p.riesgo}</span>
            <p style={{ fontSize: 12, color: "#8B94A7", margin: "12px 0 12px" }}>{p.descripcion}</p>
            <div style={{ filter: "blur(5px)", pointerEvents: "none", userSelect: "none", display: "flex", height: 8, borderRadius: 4, overflow: "hidden", marginBottom: 12 }}>
              <div style={{ width: "40%", background: "#2a78d6" }} /><div style={{ width: "35%", background: "#4a3aa7" }} /><div style={{ width: "25%", background: "#eda100" }} />
            </div>
            <button style={{ width: "100%", background: "#C9A15A", color: "#0A0F1C", border: "none", borderRadius: 4, padding: "8px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
              Desbloquear
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SeccionCDT() {
  const [monto, setMonto] = useState(10000000);
  const [tasa, setTasa] = useState(11.5);
  const [plazo, setPlazo] = useState(12);
  const final = monto * Math.pow(1 + tasa / 100, plazo / 12);

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 600, margin: "0 0 16px" }}>Simulador de CDT</h1>
      <div style={{ background: "#111827", border: "1px solid #23304A", borderRadius: 8, padding: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 16 }}>
          <Campo label="Monto (COP)"><input type="number" value={monto} onChange={(e) => setMonto(Number(e.target.value))} style={inputStyle} /></Campo>
          <Campo label="Tasa EA (%)"><input type="number" step="0.1" value={tasa} onChange={(e) => setTasa(Number(e.target.value))} style={inputStyle} /></Campo>
          <Campo label="Plazo (meses)"><input type="number" value={plazo} onChange={(e) => setPlazo(Number(e.target.value))} style={inputStyle} /></Campo>
        </div>
        <div style={{ borderTop: "1px solid #23304A", paddingTop: 12 }}>
          <p style={{ fontSize: 11, color: "#8B94A7", margin: 0 }}>MONTO FINAL ESTIMADO</p>
          <p style={{ fontSize: 22, fontFamily: "monospace", margin: "4px 0 0" }}>${Math.round(final).toLocaleString("es-CO")}</p>
        </div>
      </div>
    </div>
  );
}

function Campo({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: 11, color: "#8B94A7", display: "block", marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

function SeccionMotor() {
  const [respuestas, setRespuestas] = useState({});
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState("");
  const [modoEquipo, setModoEquipo] = useState(false);

  const actualizar = (id, valor) => setRespuestas((r) => ({ ...r, [id]: valor }));

  const generar = async () => {
    setLoading(true);
    setError("");
    setResultado(null);
    try {
      const prompt = `Eres un asistente que arma portafolios de inversión educativos con fracciones de acciones.
Universo permitido de tickers (SOLO puedes usar estos, ninguno más): ${UNIVERSO.join(", ")}.
Datos del cliente:
- Monto a invertir: ${respuestas.monto || "no especificado"} USD
- Plazo: ${respuestas.plazo || "no especificado"} meses
- Tolerancia al riesgo: ${respuestas.riesgo || "no especificado"}
- Sector de interés: ${respuestas.interes || "sin preferencia"}

Arma una combinación de 4 a 6 tickers del universo permitido, con porcentaje de asignación (deben sumar 100).
Responde SOLO con JSON válido, sin texto adicional:
{"perfil": "nombre corto del perfil", "asignaciones": [{"ticker": "AAPL", "porcentaje": 25, "motivo": "frase corta"}], "nota": "frase corta sobre el horizonte"}`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, messages: [{ role: "user", content: prompt }] }),
      });
      const data = await response.json();
      const text = data.content.map((b) => b.text || "").join("");
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      setResultado(parsed);
    } catch (e) {
      setError("No se pudo generar el portafolio. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const todasContestadas = PREGUNTAS.every((p) => respuestas[p.id]);

  const contestadas = PREGUNTAS.filter((p) => respuestas[p.id]).length;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <Sparkles size={20} color="#C9A15A" />
        <h1 style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>Arma tu portafolio</h1>
      </div>
      <p style={{ fontSize: 13, color: "#8B94A7", margin: "0 0 16px" }}>Contesta unas preguntas cortas y te armamos una combinación a tu medida.</p>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, background: "#111827", border: "1px dashed #3A3F4D", borderRadius: 4, padding: "8px 12px" }}>
        <span style={{ fontSize: 11, color: "#8B94A7" }}>SOLO PARA PRUEBAS:</span>
        <button onClick={() => setModoEquipo((m) => !m)} style={{ fontSize: 11, background: modoEquipo ? "#C9A15A" : "#23304A", color: modoEquipo ? "#0A0F1C" : "#EDEFF3", border: "none", borderRadius: 4, padding: "4px 10px", cursor: "pointer" }}>
          {modoEquipo ? "Viendo como: EQUIPO" : "Viendo como: CLIENTE"}
        </button>
      </div>

      <div style={{ display: "flex", gap: 4, marginBottom: 20 }}>
        {PREGUNTAS.map((p, i) => (
          <div key={p.id} style={{ flex: 1, height: 4, borderRadius: 2, background: respuestas[p.id] ? "#C9A15A" : "#23304A" }} />
        ))}
      </div>

      <div style={{ background: "#111827", border: "1px solid #23304A", borderRadius: 10, padding: 20, marginBottom: 20 }}>
        {PREGUNTAS.map((p, i) => (
          <div key={p.id} style={{ marginBottom: i === PREGUNTAS.length - 1 ? 0 : 18 }}>
            <label style={{ fontSize: 13, color: "#EDEFF3", display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 20, height: 20, borderRadius: "50%", background: respuestas[p.id] ? "#C9A15A" : "#23304A", color: respuestas[p.id] ? "#0A0F1C" : "#8B94A7", fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
                {i + 1}
              </span>
              {p.label}
            </label>
            {p.type === "number" ? (
              <input type="number" placeholder={p.placeholder} value={respuestas[p.id] || ""} onChange={(e) => actualizar(p.id, e.target.value)} style={inputStyle} />
            ) : (
              <select value={respuestas[p.id] || ""} onChange={(e) => actualizar(p.id, e.target.value)} style={inputStyle}>
                <option value="">Selecciona…</option>
                {p.options.map((o) => (<option key={o} value={o}>{o}</option>))}
              </select>
            )}
          </div>
        ))}
      </div>

      <button onClick={generar} disabled={!todasContestadas || loading} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", background: todasContestadas ? "#C9A15A" : "#3A3F4D", color: "#0A0F1C", border: "none", borderRadius: 6, padding: 14, fontSize: 14, fontWeight: 600, cursor: todasContestadas ? "pointer" : "not-allowed", transition: "background 0.2s" }}>
        {loading ? <Loader2 size={16} /> : <Sparkles size={16} />}
        {loading ? "Armando tu portafolio…" : todasContestadas ? "Generar portafolio personalizado" : `Faltan ${PREGUNTAS.length - contestadas} preguntas`}
      </button>

      {error && <p style={{ color: "#E8637A", fontSize: 13, marginTop: 12 }}>{error}</p>}

      {resultado && modoEquipo && (
        <div style={{ marginTop: 24, background: "#111827", border: "1px solid #23304A", borderRadius: 4, padding: 20 }}>
          <p style={{ fontSize: 12, color: "#C9A15A", margin: "0 0 4px" }}>PERFIL DETECTADO</p>
          <h2 style={{ fontSize: 20, margin: "0 0 16px" }}>{resultado.perfil}</h2>
          {resultado.asignaciones?.map((a) => (
            <div key={a.ticker} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #1A2436", padding: "10px 0" }}>
              <div><p style={{ margin: 0, fontWeight: 600 }}>{a.ticker}</p><p style={{ margin: "2px 0 0", fontSize: 12, color: "#8B94A7" }}>{a.motivo}</p></div>
              <span style={{ fontFamily: "monospace", fontSize: 16 }}>{a.porcentaje}%</span>
            </div>
          ))}
          <p style={{ fontSize: 13, color: "#8B94A7", marginTop: 12 }}>{resultado.nota}</p>
        </div>
      )}

      {resultado && !modoEquipo && (
        <div style={{ marginTop: 24, background: "#111827", border: "1px solid #23304A", borderRadius: 4, padding: 20 }}>
          <p style={{ fontSize: 12, color: "#C9A15A", margin: "0 0 4px" }}>PERFIL DETECTADO</p>
          <h2 style={{ fontSize: 20, margin: "0 0 16px" }}>{resultado.perfil}</h2>
          <p style={{ fontSize: 13, color: "#8B94A7", margin: "0 0 16px" }}>Armamos {resultado.asignaciones?.length || 0} activos para tu perfil.</p>
          <div style={{ filter: "blur(6px)", pointerEvents: "none" }}>
            {resultado.asignaciones?.map((a) => (
              <div key={a.ticker} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #1A2436", padding: "10px 0" }}>
                <div><p style={{ margin: 0, fontWeight: 600 }}>{a.ticker}</p></div>
                <span style={{ fontFamily: "monospace", fontSize: 16 }}>{a.porcentaje}%</span>
              </div>
            ))}
          </div>
          <button style={{ width: "100%", marginTop: 16, background: "#C9A15A", color: "#0A0F1C", border: "none", borderRadius: 4, padding: 12, fontWeight: 600, cursor: "pointer" }}>Desbloquear mi portafolio completo</button>
        </div>
      )}

      <div style={{ display: "flex", gap: 10, background: "#15121A", border: "1px solid #3A2430", borderRadius: 4, padding: 14, marginTop: 24 }}>
        <ShieldAlert size={16} color="#E8637A" style={{ flexShrink: 0, marginTop: 2 }} />
        <p style={{ fontSize: 11, color: "#B9A3AA", lineHeight: 1.6, margin: 0 }}>
          Contenido informativo, no es asesoría financiera regulada. Toda inversión conlleva riesgo de pérdida.
        </p>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%", background: "#0F1626", border: "1px solid #23304A", borderRadius: 4,
  padding: "10px 12px", color: "#EDEFF3", fontSize: 14, outline: "none", boxSizing: "border-box",
};

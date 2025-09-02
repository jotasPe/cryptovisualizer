import { useState, useEffect, useMemo } from "react";
import Confetti from "react-confetti";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./index.css";

export default function App() {
  const [dark, setDark] = useState(true);
  const [cryptos, setCryptos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [confetti, setConfetti] = useState(false);

  // Fetch criptomoedas
  useEffect(() => {
    async function fetchCryptos() {
      setLoading(true);
      try {
        const res = await fetch(
          "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,dogecoin,cardano,solana&order=market_cap_desc&per_page=5&page=1&sparkline=true"
        );
        const data = await res.json();
        setCryptos(data);

        // Confetti se alguma moeda subiu > 5% nas últimas 24h
        if (data.some((c) => c.price_change_percentage_24h > 5)) {
          setConfetti(true);
          setTimeout(() => setConfetti(false), 3000);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchCryptos();
    const interval = setInterval(fetchCryptos, 60000);
    return () => clearInterval(interval);
  }, []);

  // Gerar post LinkedIn
  const linkedinPost = useMemo(() => {
    if (!cryptos.length) return "";
    return `🚀 Hoje no CryptoVisualizer, os preços das principais criptomoedas:

${cryptos
  .map(
    (c) =>
      `• ${c.name} (${c.symbol.toUpperCase()}): $${c.current_price} (${c.price_change_percentage_24h.toFixed(
        2
      )}%)`
  )
  .join("\n")}

Construí esse app em React para acompanhar tendências em tempo real e gerar insights rápidos. #react #crypto #dashboard #opensource`;
  }, [cryptos]);

  const copyToClipboard = () => {
    if (!linkedinPost) return;
    navigator.clipboard.writeText(linkedinPost);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={dark ? "dark" : ""}>
      {confetti && <Confetti numberOfPieces={150} recycle={false} />}
      <div className="container">
        {/* Header */}
        <header>
          <h1>💎 CryptoVisualizer</h1>
          <button onClick={() => setDark(!dark)}>
            {dark ? "☀️ Light" : "🌙 Dark"}
          </button>
        </header>

        {/* Grid de moedas */}
        <section className="grid">
          {loading && <p>Carregando...</p>}
          {!loading &&
            cryptos.map((coin, idx) => (
              <div key={coin.id} className="card">
                <h2>{coin.name}</h2>
                <div className="crypto-price">${coin.current_price}</div>
                <div
                  className={`crypto-change ${
                    coin.price_change_percentage_24h >= 0 ? "up" : "down"
                  }`}
                >
                  {coin.price_change_percentage_24h >= 0 ? "▲" : "▼"}{" "}
                  {coin.price_change_percentage_24h.toFixed(2)}%
                </div>

                {coin.price_change_percentage_24h >= 5 && (
                  <div className="badge">Top Gainer 🚀</div>
                )}

                {/* Sparkline */}
                {coin.sparkline_in_7d?.price && (
                  <div style={{ width: "100%", height: 80, marginTop: 10 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={coin.sparkline_in_7d.price.map((p, i) => ({
                          day: i,
                          price: p,
                        }))}
                      >
                        <Area
                          type="monotone"
                          dataKey="price"
                          stroke="#fff"
                          fill="rgba(255,255,255,0.3)"
                        />
                        <XAxis dataKey="day" hide />
                        <YAxis hide domain={["dataMin", "dataMax"]} />
                        <Tooltip
                          contentStyle={{
                            background: "#1e293b",
                            borderRadius: 10,
                            border: "none",
                            color: "#fff",
                          }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            ))}
        </section>

        {/* LinkedIn Post Generator */}
        {linkedinPost && (
          <section style={{ marginTop: "2rem" }}>
            <h2>✍️ Gerador de Post LinkedIn</h2>
            <div className="card">
              <pre style={{ whiteSpace: "pre-wrap" }}>{linkedinPost}</pre>
              <button onClick={copyToClipboard} style={{ marginTop: "10px" }}>
                {copied ? "✅ Copiado!" : "📋 Copiar para LinkedIn"}
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

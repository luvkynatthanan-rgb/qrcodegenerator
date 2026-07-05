"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";

type QrKind = "url" | "text" | "wifi" | "vcard";

type WifiSecurity = "WPA" | "WEP" | "nopass";

const presets = [
  { name: "Neon Mint", fg: "#31ffd2", bg: "#090b18" },
  { name: "Hot Coral", fg: "#ff4d8d", bg: "#100712" },
  { name: "Solar Pop", fg: "#ffe45e", bg: "#101928" },
  { name: "Cyber Blue", fg: "#46a6ff", bg: "#070b1d" },
];

function escapeWifi(value: string) {
  return value.replace(/([\\;,":])/g, "\\$1");
}

function buildVCard({
  fullName,
  phone,
  email,
  company,
  website,
}: {
  fullName: string;
  phone: string;
  email: string;
  company: string;
  website: string;
}) {
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${fullName || "New Contact"}`,
    company ? `ORG:${company}` : "",
    phone ? `TEL:${phone}` : "",
    email ? `EMAIL:${email}` : "",
    website ? `URL:${website}` : "",
    "END:VCARD",
  ]
    .filter(Boolean)
    .join("\n");
}

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgHolderRef = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<QrKind>("url");
  const [url, setUrl] = useState("https://example.com");
  const [text, setText] = useState("Hello from Vivid QR Studio");
  const [ssid, setSsid] = useState("My WiFi");
  const [password, setPassword] = useState("bright-password");
  const [security, setSecurity] = useState<WifiSecurity>("WPA");
  const [hiddenWifi, setHiddenWifi] = useState(false);
  const [fullName, setFullName] = useState("Nicha Chuen");
  const [phone, setPhone] = useState("+66 81 234 5678");
  const [email, setEmail] = useState("hello@example.com");
  const [company, setCompany] = useState("Vivid Studio");
  const [website, setWebsite] = useState("https://example.com");
  const [foreground, setForeground] = useState("#31ffd2");
  const [background, setBackground] = useState("#090b18");
  const [frameText, setFrameText] = useState("SCAN ME");
  const [error, setError] = useState("");

  const qrValue = useMemo(() => {
    if (kind === "url") return url.trim() || "https://example.com";
    if (kind === "text") return text.trim() || " ";
    if (kind === "wifi") {
      return `WIFI:T:${security};S:${escapeWifi(ssid)};P:${escapeWifi(password)};H:${hiddenWifi ? "true" : "false"};;`;
    }
    return buildVCard({ fullName, phone, email, company, website });
  }, [
    kind,
    url,
    text,
    ssid,
    password,
    security,
    hiddenWifi,
    fullName,
    phone,
    email,
    company,
    website,
  ]);

  useEffect(() => {
    let mounted = true;

    async function renderQr() {
      try {
        setError("");
        const options = {
          width: 920,
          margin: 2,
          color: { dark: foreground, light: background },
          errorCorrectionLevel: "H" as const,
        };

        if (canvasRef.current) {
          await QRCode.toCanvas(canvasRef.current, qrValue, options);
        }

        const svg = await QRCode.toString(qrValue, {
          ...options,
          type: "svg",
        });

        if (mounted && svgHolderRef.current) {
          svgHolderRef.current.innerHTML = svg;
        }
      } catch {
        if (mounted) setError("QR นี้ยาวเกินไปเล็กน้อย ลองลดข้อความลง");
      }
    }

    renderQr();
    return () => {
      mounted = false;
    };
  }, [qrValue, foreground, background]);

  function downloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = "vivid-qr.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  function downloadSvg() {
    const svg = svgHolderRef.current?.querySelector("svg");
    if (!svg) return;

    const blob = new Blob([svg.outerHTML], { type: "image/svg+xml" });
    const link = document.createElement("a");
    link.download = "vivid-qr.svg";
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <main className="shell">
      <section className="hero">
        <div className="heroText">
          <p className="eyebrow">QR code generation platform</p>
          <h1>Vivid QR Studio</h1>
          <p className="lede">
            สร้าง QR สำหรับ URL, ข้อความ, WiFi และ vCard พร้อมสีสดใส frame text และ export พร้อมใช้
          </p>
        </div>
        <div className="heroStats" aria-label="QR generator highlights">
          <span>PNG</span>
          <span>SVG</span>
          <span>Responsive</span>
        </div>
      </section>

      <section className="workspace" aria-label="QR generator">
        <form className="panel controls">
          <div className="sectionHeader">
            <span>Content</span>
            <strong>{kind.toUpperCase()}</strong>
          </div>

          <div className="typeGrid" role="tablist" aria-label="QR content type">
            {(["url", "text", "wifi", "vcard"] as QrKind[]).map((item) => (
              <button
                className={kind === item ? "typeButton active" : "typeButton"}
                key={item}
                onClick={() => setKind(item)}
                type="button"
                role="tab"
                aria-selected={kind === item}
              >
                {item}
              </button>
            ))}
          </div>

          {kind === "url" && (
            <label>
              URL
              <input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://..." />
            </label>
          )}

          {kind === "text" && (
            <label>
              Text
              <textarea value={text} onChange={(event) => setText(event.target.value)} rows={5} />
            </label>
          )}

          {kind === "wifi" && (
            <div className="fieldStack">
              <label>
                Network name
                <input value={ssid} onChange={(event) => setSsid(event.target.value)} />
              </label>
              <label>
                Password
                <input value={password} onChange={(event) => setPassword(event.target.value)} />
              </label>
              <label>
                Security
                <select value={security} onChange={(event) => setSecurity(event.target.value as WifiSecurity)}>
                  <option value="WPA">WPA/WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">No password</option>
                </select>
              </label>
              <label className="checkRow">
                <input
                  checked={hiddenWifi}
                  onChange={(event) => setHiddenWifi(event.target.checked)}
                  type="checkbox"
                />
                Hidden network
              </label>
            </div>
          )}

          {kind === "vcard" && (
            <div className="fieldGrid">
              <label>
                Full name
                <input value={fullName} onChange={(event) => setFullName(event.target.value)} />
              </label>
              <label>
                Phone
                <input value={phone} onChange={(event) => setPhone(event.target.value)} />
              </label>
              <label>
                Email
                <input value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
              <label>
                Company
                <input value={company} onChange={(event) => setCompany(event.target.value)} />
              </label>
              <label className="wide">
                Website
                <input value={website} onChange={(event) => setWebsite(event.target.value)} />
              </label>
            </div>
          )}

          <div className="sectionHeader">
            <span>Style</span>
            <strong>Live</strong>
          </div>

          <div className="presetRow">
            {presets.map((preset) => (
              <button
                aria-label={preset.name}
                className="swatch"
                key={preset.name}
                onClick={() => {
                  setForeground(preset.fg);
                  setBackground(preset.bg);
                }}
                style={{ background: `linear-gradient(135deg, ${preset.fg} 0 48%, ${preset.bg} 52% 100%)` }}
                type="button"
              />
            ))}
          </div>

          <div className="fieldGrid">
            <label>
              Foreground
              <input value={foreground} onChange={(event) => setForeground(event.target.value)} type="color" />
            </label>
            <label>
              Background
              <input value={background} onChange={(event) => setBackground(event.target.value)} type="color" />
            </label>
            <label className="wide">
              Frame text
              <input value={frameText} onChange={(event) => setFrameText(event.target.value)} maxLength={28} />
            </label>
          </div>
        </form>

        <section className="previewColumn">
          <div className="qrStage" style={{ backgroundColor: background }}>
            <div className="frameText top">{frameText}</div>
            <div className="frameText right">{frameText}</div>
            <canvas aria-label="Generated QR code" ref={canvasRef} />
            <div className="frameText bottom">{frameText}</div>
            <div className="frameText left">{frameText}</div>
          </div>
          {error && <p className="error">{error}</p>}
          <div className="actions">
            <button onClick={downloadPng} type="button">Export PNG</button>
            <button onClick={downloadSvg} type="button">Export SVG</button>
          </div>
          <div className="hiddenSvg" ref={svgHolderRef} aria-hidden="true" />
        </section>
      </section>
    </main>
  );
}

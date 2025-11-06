"use client";

import { useEffect, useMemo, useState } from "react";
import { useUniverseStore } from "@/store/useStore";
import { solarSystemPreset, randomBody } from "@/lib/presets";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
      <div style={{ opacity: 0.85, fontSize: 12 }}>{label}</div>
      <div>{children}</div>
    </div>
  );
}

export function UIControls() {
  const {
    paused, setPaused, timeScale, setTimeScale, resetWithBodies, addBody, removeBody,
    bodies, focusId, setFocusId, clearAll
  } = useUniverseStore();

  const [mass, setMass] = useState(3e-6); // Earth mass in solar masses
  const [radius, setRadius] = useState(0.009);

  const canFocus = useMemo(() => bodies.map(b => ({ id: b.id, name: b.name })), [bodies]);

  useEffect(() => {
    if (bodies.length === 0) {
      resetWithBodies(solarSystemPreset());
    }
  }, [bodies.length, resetWithBodies]);

  return (
    <div style={{ pointerEvents: "auto", background: "rgba(0,0,0,0.6)", padding: 12, borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(4px)" }}>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Universe Sandbox</div>

      <Row label="Simulation">
        <button onClick={() => setPaused(!paused)} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #333", background: paused ? "#224" : "#243" }}>
          {paused ? "Play" : "Pause"}
        </button>
        <button onClick={() => clearAll()} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #333", background: "#312" }}>Clear</button>
        <button onClick={() => resetWithBodies(solarSystemPreset())} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #333", background: "#233" }}>Solar System</button>
      </Row>

      <Row label={`Speed x${timeScale.toFixed(1)}`}>
        <input type="range" min={0} max={5000} value={timeScale} onChange={(e) => setTimeScale(parseFloat(e.target.value))} />
      </Row>

      <Row label="Focus">
        <select value={focusId ?? ""} onChange={(e) => setFocusId(e.target.value || null)}>
          <option value="">Free camera</option>
          {canFocus.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </Row>

      <div style={{ height: 1, background: "#333", margin: "10px 0" }} />

      <Row label="New body mass (M?)">
        <input type="number" step="1e-6" value={mass} onChange={(e) => setMass(parseFloat(e.target.value) || 0)} style={{ width: 120 }} />
      </Row>
      <Row label="Radius (AU)">
        <input type="number" step="0.001" value={radius} onChange={(e) => setRadius(parseFloat(e.target.value) || 0)} style={{ width: 120 }} />
      </Row>
      <Row label="Add">
        <button onClick={() => addBody(randomBody({ mass, radius }))} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #333", background: "#223" }}>Random Orbit</button>
      </Row>

      <div style={{ marginTop: 8, fontSize: 12, opacity: 0.8 }}>Bodies: {bodies.length}</div>
      <div style={{ maxHeight: 180, overflow: "auto", marginTop: 6, border: "1px solid #222", borderRadius: 6 }}>
        {bodies.map((b) => (
          <div key={b.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 8px", borderBottom: "1px solid #111" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: 10, background: b.color }} />
              <div style={{ fontSize: 12 }}>{b.name}</div>
            </div>
            <button onClick={() => removeBody(b.id)} style={{ padding: "2px 6px", borderRadius: 4, border: "1px solid #333", background: "#311" }}>Remove</button>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10, fontSize: 11, opacity: 0.7 }}>
        Units: AU, year, solar mass. G = 4??.
      </div>
    </div>
  );
}

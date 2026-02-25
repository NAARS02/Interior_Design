import { useState, useRef, useEffect, Suspense, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Text, Box, Plane, Cylinder, Sphere } from "@react-three/drei";
import * as THREE from "three";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const STYLE_PRESETS = {
  Modern: {
    wall: "#F5F0EB",
    floor: "#8B6F47",
    accent: "#2C3E50",
    trim: "#E8DDD0",
    light: "#FFF8F0",
    name: "Modern",
    emoji: "🏙️",
    desc: "Clean lines, warm neutrals",
  },
  Minimalist: {
    wall: "#FAFAFA",
    floor: "#D4C5B0",
    accent: "#1A1A1A",
    trim: "#EFEFEF",
    light: "#FFFFFF",
    name: "Minimalist",
    emoji: "◻️",
    desc: "Less is more, pure forms",
  },
  Scandinavian: {
    wall: "#E8EEF4",
    floor: "#C8B89A",
    accent: "#5B8DB8",
    trim: "#D6E4F0",
    light: "#F0F6FF",
    name: "Scandinavian",
    emoji: "🌿",
    desc: "Cozy hygge vibes",
  },
  Industrial: {
    wall: "#B8B0A8",
    floor: "#5C4A3A",
    accent: "#8B4513",
    trim: "#9C9490",
    light: "#F5E6D3",
    name: "Industrial",
    emoji: "🔩",
    desc: "Raw textures, exposed elements",
  },
  Bohemian: {
    wall: "#E8D5C4",
    floor: "#A0785A",
    accent: "#8B2635",
    trim: "#D4A574",
    light: "#FFF0E0",
    name: "Bohemian",
    emoji: "🌺",
    desc: "Eclectic, colorful, free-spirited",
  },
  "Mid-Century": {
    wall: "#F2EBD9",
    floor: "#7B5E3A",
    accent: "#C4622D",
    trim: "#DDD0B8",
    light: "#FFF5E6",
    name: "Mid-Century",
    emoji: "🪑",
    desc: "Retro warmth, organic shapes",
  },
};

const FURNITURE_CATALOG = [
  { id: "sofa", label: "Sofa", emoji: "🛋️", w: 2.2, d: 0.9, h: 0.8, color: "#8B7355" },
  { id: "coffee_table", label: "Coffee Table", emoji: "☕", w: 1.2, d: 0.6, h: 0.4, color: "#6B4F2A" },
  { id: "armchair", label: "Armchair", emoji: "🪑", w: 0.9, d: 0.9, h: 0.9, color: "#7A6B5A" },
  { id: "bookshelf", label: "Bookshelf", emoji: "📚", w: 0.4, d: 1.2, h: 1.8, color: "#5C4A3A" },
  { id: "plant", label: "Plant", emoji: "🌿", w: 0.5, d: 0.5, h: 1.2, color: "#2D6A4F" },
  { id: "lamp", label: "Floor Lamp", emoji: "💡", w: 0.3, d: 0.3, h: 1.6, color: "#C4A35A" },
  { id: "tv_stand", label: "TV Stand", emoji: "📺", w: 1.8, d: 0.4, h: 0.5, color: "#3D2B1F" },
  { id: "dining_table", label: "Dining Table", emoji: "🍽️", w: 1.6, d: 0.9, h: 0.75, color: "#7B5E3A" },
  { id: "bed", label: "Bed", emoji: "🛏️", w: 1.8, d: 2.0, h: 0.6, color: "#9B8B7B" },
  { id: "wardrobe", label: "Wardrobe", emoji: "👔", w: 1.6, d: 0.6, h: 2.0, color: "#4A3728" },
  { id: "rug", label: "Area Rug", emoji: "🟫", w: 2.5, d: 1.8, h: 0.02, color: "#B8956A" },
  { id: "desk", label: "Desk", emoji: "🖥️", w: 1.4, d: 0.6, h: 0.75, color: "#6B5040" },
];

// ─── 3D COMPONENTS ───────────────────────────────────────────────────────────

function Room({ style }) {
  const wallColor = style.wall;
  const floorColor = style.floor;
  const trimColor = style.trim;

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color={floorColor} roughness={0.8} metalness={0.05} />
      </mesh>
      {/* Back Wall */}
      <mesh position={[0, 2.5, -5]} receiveShadow>
        <planeGeometry args={[10, 5]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>
      {/* Left Wall */}
      <mesh position={[-5, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[10, 5]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>
      {/* Right Wall */}
      <mesh position={[5, 2.5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[10, 5]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>
      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color={style.light} roughness={1} />
      </mesh>
      {/* Baseboard trim - back */}
      <mesh position={[0, 0.05, -4.95]}>
        <boxGeometry args={[10, 0.12, 0.05]} />
        <meshStandardMaterial color={trimColor} roughness={0.7} />
      </mesh>
      {/* Baseboard trim - left */}
      <mesh position={[-4.95, 0.05, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[10, 0.12, 0.05]} />
        <meshStandardMaterial color={trimColor} roughness={0.7} />
      </mesh>
      {/* Baseboard trim - right */}
      <mesh position={[4.95, 0.05, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[10, 0.12, 0.05]} />
        <meshStandardMaterial color={trimColor} roughness={0.7} />
      </mesh>
      {/* Window frame */}
      <mesh position={[0, 2.5, -4.98]}>
        <boxGeometry args={[2.2, 1.8, 0.08]} />
        <meshStandardMaterial color={trimColor} roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.5, -4.97]}>
        <boxGeometry args={[1.9, 1.5, 0.06]} />
        <meshStandardMaterial color="#ADE8F4" transparent opacity={0.4} roughness={0.1} metalness={0.1} />
      </mesh>
      {/* Ceiling light */}
      <mesh position={[0, 4.9, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.08, 16]} />
        <meshStandardMaterial color="#F5F5F0" emissive="#FFFAEE" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function FurniturePiece({ item, selected, onSelect, style }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (meshRef.current) {
      if (selected) {
        meshRef.current.position.y = item.y + Math.sin(Date.now() * 0.003) * 0.04 + 0.04;
      } else {
        meshRef.current.position.y = item.y;
      }
    }
  });

  const baseColor = item.overrideColor || item.color;
  const displayColor = hovered ? new THREE.Color(baseColor).lerp(new THREE.Color(style.accent), 0.25).getStyle() : baseColor;

  return (
    <group position={[item.x, 0, item.z]} rotation={[0, item.rotation || 0, 0]}>
      <mesh
        ref={meshRef}
        position={[0, item.h / 2, 0]}
        castShadow
        receiveShadow
        onClick={(e) => { e.stopPropagation(); onSelect(item.instanceId); }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[item.w, item.h, item.d]} />
        <meshStandardMaterial
          color={displayColor}
          roughness={0.75}
          metalness={item.id === "lamp" ? 0.3 : 0.05}
          emissive={selected ? style.accent : "#000000"}
          emissiveIntensity={selected ? 0.12 : 0}
        />
      </mesh>
      {/* Selection ring */}
      {selected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[Math.max(item.w, item.d) * 0.6, Math.max(item.w, item.d) * 0.65, 32]} />
          <meshBasicMaterial color={style.accent} transparent opacity={0.7} />
        </mesh>
      )}
      {/* Label on hover */}
      {hovered && !selected && (
        <Text
          position={[0, item.h + 0.35, 0]}
          fontSize={0.2}
          color={style.accent}
          anchorX="center"
          anchorY="bottom"
          font={undefined}
        >
          {item.label}
        </Text>
      )}
    </group>
  );
}

function Scene({ style, furniture, selectedId, onSelectFurniture }) {
  return (
    <>
      <ambientLight intensity={0.5} color={style.light} />
      <directionalLight
        position={[3, 8, 5]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        color={style.light}
      />
      <pointLight position={[0, 4.5, 0]} intensity={0.8} color={style.light} />
      <pointLight position={[3, 3, 3]} intensity={0.3} color="#FFF5E6" />

      <Suspense fallback={null}>
        <Room style={style} />
        {furniture.map((item) => (
          <FurniturePiece
            key={item.instanceId}
            item={item}
            selected={selectedId === item.instanceId}
            onSelect={onSelectFurniture}
            style={style}
          />
        ))}
      </Suspense>

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={3}
        maxDistance={14}
        maxPolarAngle={Math.PI / 2 - 0.05}
        target={[0, 1.5, 0]}
      />
      <PerspectiveCamera makeDefault position={[6, 5, 7]} fov={50} />
    </>
  );
}

// ─── AI SUGGESTION ENGINE ────────────────────────────────────────────────────

async function getAISuggestions(style, furniture, userPrompt) {
  const furnitureList = furniture.map((f) => f.label).join(", ") || "empty room";
  const systemPrompt = `You are an expert interior designer AI. Give concise, actionable interior design suggestions. Always respond in JSON format exactly like this:
{
  "overview": "2-3 sentence style overview",
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3", "suggestion 4"],
  "colorTip": "one specific color tip",
  "furnitureTip": "one furniture arrangement tip",
  "accessoryIdeas": ["idea 1", "idea 2", "idea 3"]
}`;

  const userMsg = userPrompt
    ? `Style: ${style.name}. Current furniture: ${furnitureList}. User request: ${userPrompt}`
    : `Style: ${style.name}. Current furniture: ${furnitureList}. Give design suggestions for this ${style.name} style room.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userMsg }],
    }),
  });

  const data = await response.json();
  const text = data.content?.[0]?.text || "{}";
  try {
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    return { overview: text, suggestions: [], colorTip: "", furnitureTip: "", accessoryIdeas: [] };
  }
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

let instanceCounter = 0;

export default function InteriorVisualizer() {
  const [activeStyle, setActiveStyle] = useState("Modern");
  const [furniture, setFurniture] = useState([
    { ...FURNITURE_CATALOG[0], instanceId: "sofa_0", x: 0, y: 0, z: 1.5, rotation: 0 },
    { ...FURNITURE_CATALOG[1], instanceId: "ct_0", x: 0, y: 0, z: 3, rotation: 0 },
    { ...FURNITURE_CATALOG[4], instanceId: "plant_0", x: -3.5, y: 0, z: -3.5, rotation: 0 },
  ]);
  const [selectedId, setSelectedId] = useState(null);
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [activePanel, setActivePanel] = useState("furniture"); // furniture | ai | controls
  const [notification, setNotification] = useState("");

  const style = STYLE_PRESETS[activeStyle];
  const selectedItem = furniture.find((f) => f.instanceId === selectedId);

  const showNotif = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 2200);
  };

  const addFurniture = (catalogItem) => {
    const newItem = {
      ...catalogItem,
      instanceId: `${catalogItem.id}_${++instanceCounter}`,
      x: (Math.random() - 0.5) * 6,
      y: 0,
      z: (Math.random() - 0.5) * 6,
      rotation: 0,
    };
    setFurniture((prev) => [...prev, newItem]);
    setSelectedId(newItem.instanceId);
    showNotif(`${catalogItem.emoji} ${catalogItem.label} added!`);
  };

  const removeSelected = () => {
    if (!selectedId) return;
    const item = furniture.find((f) => f.instanceId === selectedId);
    setFurniture((prev) => prev.filter((f) => f.instanceId !== selectedId));
    setSelectedId(null);
    if (item) showNotif(`${item.emoji} ${item.label} removed`);
  };

  const moveSelected = (dx, dz) => {
    if (!selectedId) return;
    setFurniture((prev) =>
      prev.map((f) =>
        f.instanceId === selectedId
          ? { ...f, x: Math.max(-4.5, Math.min(4.5, f.x + dx)), z: Math.max(-4.5, Math.min(4.5, f.z + dz)) }
          : f
      )
    );
  };

  const rotateSelected = (delta) => {
    if (!selectedId) return;
    setFurniture((prev) =>
      prev.map((f) =>
        f.instanceId === selectedId ? { ...f, rotation: (f.rotation || 0) + delta } : f
      )
    );
  };

  const handleAiSuggest = async () => {
    setAiLoading(true);
    setAiSuggestions(null);
    try {
      const result = await getAISuggestions(style, furniture, aiPrompt);
      setAiSuggestions(result);
    } catch (e) {
      setAiSuggestions({ overview: "Could not connect to AI. Please try again.", suggestions: [], colorTip: "", furnitureTip: "", accessoryIdeas: [] });
    }
    setAiLoading(false);
  };

  // Keyboard controls
  useEffect(() => {
    const handler = (e) => {
      if (!selectedId) return;
      const step = 0.3;
      if (e.key === "ArrowLeft") moveSelected(-step, 0);
      if (e.key === "ArrowRight") moveSelected(step, 0);
      if (e.key === "ArrowUp") moveSelected(0, -step);
      if (e.key === "ArrowDown") moveSelected(0, step);
      if (e.key === "r" || e.key === "R") rotateSelected(Math.PI / 4);
      if (e.key === "Delete" || e.key === "Backspace") removeSelected();
      if (e.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selectedId, furniture]);

  return (
    <div style={{
      width: "100vw", height: "100vh", display: "flex", flexDirection: "column",
      background: "#0F0E0C", fontFamily: "'Georgia', 'Times New Roman', serif",
      overflow: "hidden", color: "#F5EDD8"
    }}>
      {/* ── TOP BAR ── */}
      <div style={{
        height: 52, background: "rgba(15,14,12,0.97)", borderBottom: "1px solid rgba(200,170,120,0.2)",
        display: "flex", alignItems: "center", padding: "0 20px", gap: 16, zIndex: 100,
        backdropFilter: "blur(10px)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 6,
            background: "linear-gradient(135deg, #C4A35A, #8B6F47)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14
          }}>🏠</div>
          <span style={{ fontSize: 15, fontWeight: "bold", letterSpacing: "0.05em", color: "#C4A35A" }}>
            INTERIOR AI
          </span>
        </div>
        <div style={{ flex: 1 }} />
        {/* Style presets */}
        <div style={{ display: "flex", gap: 6 }}>
          {Object.keys(STYLE_PRESETS).map((s) => (
            <button
              key={s}
              onClick={() => setActiveStyle(s)}
              style={{
                padding: "4px 10px", borderRadius: 20, border: "1px solid",
                borderColor: activeStyle === s ? "#C4A35A" : "rgba(200,170,120,0.25)",
                background: activeStyle === s ? "rgba(196,163,90,0.2)" : "transparent",
                color: activeStyle === s ? "#C4A35A" : "rgba(245,237,216,0.5)",
                cursor: "pointer", fontSize: 11, letterSpacing: "0.06em",
                fontFamily: "inherit", transition: "all 0.2s"
              }}
            >
              {STYLE_PRESETS[s].emoji} {s}
            </button>
          ))}
        </div>
      </div>

      {/* ── MAIN AREA ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* 3D Canvas */}
        <div style={{ flex: 1, position: "relative" }} onClick={(e) => {
          if (e.target.tagName === "CANVAS") setSelectedId(null);
        }}>
          <Canvas shadows gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}>
            <Scene
              style={style}
              furniture={furniture}
              selectedId={selectedId}
              onSelectFurniture={setSelectedId}
            />
          </Canvas>

          {/* Overlay info */}
          <div style={{
            position: "absolute", bottom: 16, left: 16, fontSize: 11,
            color: "rgba(245,237,216,0.4)", letterSpacing: "0.05em",
            pointerEvents: "none"
          }}>
            ORBIT: drag • ZOOM: scroll • SELECT: click furniture
          </div>

          {/* Selected item controls */}
          {selectedItem && (
            <div style={{
              position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)",
              background: "rgba(15,14,12,0.92)", border: "1px solid rgba(196,163,90,0.4)",
              borderRadius: 12, padding: "10px 16px", display: "flex", gap: 8, alignItems: "center",
              backdropFilter: "blur(12px)"
            }}>
              <span style={{ fontSize: 12, color: "#C4A35A", marginRight: 4 }}>
                {selectedItem.emoji} {selectedItem.label}
              </span>
              {[["←", () => moveSelected(-0.4, 0)], ["→", () => moveSelected(0.4, 0)],
                ["↑", () => moveSelected(0, -0.4)], ["↓", () => moveSelected(0, 0.4)],
                ["↺", () => rotateSelected(-Math.PI / 4)], ["↻", () => rotateSelected(Math.PI / 4)],
              ].map(([label, fn]) => (
                <button key={label} onClick={fn} style={{
                  width: 32, height: 32, borderRadius: 8, border: "1px solid rgba(196,163,90,0.3)",
                  background: "rgba(196,163,90,0.1)", color: "#C4A35A", cursor: "pointer",
                  fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "inherit"
                }}>{label}</button>
              ))}
              <button onClick={removeSelected} style={{
                width: 32, height: 32, borderRadius: 8, border: "1px solid rgba(220,80,80,0.4)",
                background: "rgba(220,80,80,0.12)", color: "#E05555", cursor: "pointer",
                fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center"
              }}>✕</button>
            </div>
          )}

          {/* Notification */}
          {notification && (
            <div style={{
              position: "absolute", top: 16, left: "50%", transform: "translateX(-50%)",
              background: "rgba(196,163,90,0.15)", border: "1px solid rgba(196,163,90,0.5)",
              borderRadius: 8, padding: "8px 16px", fontSize: 13, color: "#C4A35A",
              backdropFilter: "blur(10px)", animation: "fadeIn 0.2s ease"
            }}>
              {notification}
            </div>
          )}
        </div>

        {/* ── RIGHT PANEL ── */}
        <div style={{
          width: 300, background: "rgba(15,14,12,0.97)",
          borderLeft: "1px solid rgba(200,170,120,0.15)",
          display: "flex", flexDirection: "column", overflow: "hidden"
        }}>
          {/* Panel tabs */}
          <div style={{ display: "flex", borderBottom: "1px solid rgba(200,170,120,0.15)" }}>
            {[["furniture", "🛋️ Furniture"], ["ai", "✨ AI Design"], ["controls", "⌨️ Keys"]].map(([key, label]) => (
              <button key={key} onClick={() => setActivePanel(key)} style={{
                flex: 1, padding: "12px 4px", border: "none",
                background: activePanel === key ? "rgba(196,163,90,0.12)" : "transparent",
                color: activePanel === key ? "#C4A35A" : "rgba(245,237,216,0.4)",
                cursor: "pointer", fontSize: 11, letterSpacing: "0.05em",
                fontFamily: "inherit", borderBottom: activePanel === key ? "2px solid #C4A35A" : "2px solid transparent",
                transition: "all 0.2s"
              }}>{label}</button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
            {/* FURNITURE PANEL */}
            {activePanel === "furniture" && (
              <div>
                <div style={{ fontSize: 11, color: "rgba(245,237,216,0.35)", letterSpacing: "0.1em", marginBottom: 12 }}>
                  CLICK TO ADD TO ROOM
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {FURNITURE_CATALOG.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => addFurniture(item)}
                      style={{
                        padding: "10px 8px", borderRadius: 10,
                        border: "1px solid rgba(200,170,120,0.2)",
                        background: "rgba(200,170,120,0.05)",
                        color: "#F5EDD8", cursor: "pointer",
                        textAlign: "center", fontFamily: "inherit",
                        transition: "all 0.2s", fontSize: 12
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.borderColor = "rgba(196,163,90,0.6)";
                        e.currentTarget.style.background = "rgba(196,163,90,0.1)";
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.borderColor = "rgba(200,170,120,0.2)";
                        e.currentTarget.style.background = "rgba(200,170,120,0.05)";
                      }}
                    >
                      <div style={{ fontSize: 22, marginBottom: 4 }}>{item.emoji}</div>
                      <div style={{ fontSize: 11, color: "rgba(245,237,216,0.7)" }}>{item.label}</div>
                    </button>
                  ))}
                </div>

                {furniture.length > 0 && (
                  <div style={{ marginTop: 20 }}>
                    <div style={{ fontSize: 11, color: "rgba(245,237,216,0.35)", letterSpacing: "0.1em", marginBottom: 10 }}>
                      IN ROOM ({furniture.length})
                    </div>
                    {furniture.map((f) => (
                      <div
                        key={f.instanceId}
                        onClick={() => setSelectedId(f.instanceId === selectedId ? null : f.instanceId)}
                        style={{
                          display: "flex", alignItems: "center", gap: 8,
                          padding: "7px 10px", borderRadius: 8, cursor: "pointer",
                          background: selectedId === f.instanceId ? "rgba(196,163,90,0.15)" : "transparent",
                          border: "1px solid",
                          borderColor: selectedId === f.instanceId ? "rgba(196,163,90,0.4)" : "transparent",
                          marginBottom: 4, transition: "all 0.15s"
                        }}
                      >
                        <span>{f.emoji}</span>
                        <span style={{ fontSize: 12, flex: 1 }}>{f.label}</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); setFurniture(prev => prev.filter(x => x.instanceId !== f.instanceId)); if (selectedId === f.instanceId) setSelectedId(null); }}
                          style={{ background: "none", border: "none", color: "rgba(220,80,80,0.5)", cursor: "pointer", fontSize: 12, padding: "0 2px" }}
                        >✕</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* AI PANEL */}
            {activePanel === "ai" && (
              <div>
                <div style={{ fontSize: 11, color: "rgba(245,237,216,0.35)", letterSpacing: "0.1em", marginBottom: 12 }}>
                  AI INTERIOR DESIGNER
                </div>

                {/* Style info card */}
                <div style={{
                  padding: 12, borderRadius: 10, marginBottom: 14,
                  background: "rgba(196,163,90,0.08)", border: "1px solid rgba(196,163,90,0.25)"
                }}>
                  <div style={{ fontSize: 13, color: "#C4A35A", marginBottom: 4 }}>
                    {style.emoji} {style.name} Style
                  </div>
                  <div style={{ fontSize: 11, color: "rgba(245,237,216,0.5)" }}>{style.desc}</div>
                </div>

                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Ask AI... e.g. 'How to make this feel cozier?' or 'Best lighting ideas?'"
                  style={{
                    width: "100%", height: 80, background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(200,170,120,0.25)", borderRadius: 8,
                    color: "#F5EDD8", padding: 10, fontSize: 12, fontFamily: "inherit",
                    resize: "none", outline: "none", boxSizing: "border-box",
                    lineHeight: 1.5
                  }}
                />

                <button
                  onClick={handleAiSuggest}
                  disabled={aiLoading}
                  style={{
                    width: "100%", marginTop: 10, padding: "10px 0", borderRadius: 8,
                    background: aiLoading ? "rgba(196,163,90,0.2)" : "linear-gradient(135deg, #C4A35A, #8B6F47)",
                    border: "none", color: aiLoading ? "rgba(196,163,90,0.6)" : "#0F0E0C",
                    cursor: aiLoading ? "not-allowed" : "pointer", fontSize: 13,
                    fontFamily: "inherit", fontWeight: "bold", letterSpacing: "0.05em",
                    transition: "all 0.2s"
                  }}
                >
                  {aiLoading ? "✨ Thinking..." : "✨ Get AI Suggestions"}
                </button>

                {aiSuggestions && (
                  <div style={{ marginTop: 16 }}>
                    {aiSuggestions.overview && (
                      <div style={{
                        padding: 12, borderRadius: 10, marginBottom: 12,
                        background: "rgba(196,163,90,0.06)", border: "1px solid rgba(196,163,90,0.2)",
                        fontSize: 12, lineHeight: 1.6, color: "rgba(245,237,216,0.8)"
                      }}>
                        {aiSuggestions.overview}
                      </div>
                    )}

                    {aiSuggestions.suggestions?.length > 0 && (
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: 10, color: "rgba(196,163,90,0.6)", letterSpacing: "0.1em", marginBottom: 8 }}>
                          SUGGESTIONS
                        </div>
                        {aiSuggestions.suggestions.map((s, i) => (
                          <div key={i} style={{
                            padding: "8px 10px", borderRadius: 7, marginBottom: 6,
                            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(200,170,120,0.12)",
                            fontSize: 12, color: "rgba(245,237,216,0.75)", lineHeight: 1.5,
                            display: "flex", gap: 8
                          }}>
                            <span style={{ color: "#C4A35A", flexShrink: 0 }}>→</span>
                            {s}
                          </div>
                        ))}
                      </div>
                    )}

                    {aiSuggestions.colorTip && (
                      <div style={{ marginBottom: 8 }}>
                        <div style={{ fontSize: 10, color: "rgba(196,163,90,0.6)", letterSpacing: "0.1em", marginBottom: 6 }}>COLOR TIP</div>
                        <div style={{ fontSize: 12, color: "rgba(245,237,216,0.7)", padding: "8px 10px", background: "rgba(255,255,255,0.03)", borderRadius: 7, lineHeight: 1.5 }}>
                          🎨 {aiSuggestions.colorTip}
                        </div>
                      </div>
                    )}

                    {aiSuggestions.furnitureTip && (
                      <div style={{ marginBottom: 8 }}>
                        <div style={{ fontSize: 10, color: "rgba(196,163,90,0.6)", letterSpacing: "0.1em", marginBottom: 6 }}>LAYOUT TIP</div>
                        <div style={{ fontSize: 12, color: "rgba(245,237,216,0.7)", padding: "8px 10px", background: "rgba(255,255,255,0.03)", borderRadius: 7, lineHeight: 1.5 }}>
                          🛋️ {aiSuggestions.furnitureTip}
                        </div>
                      </div>
                    )}

                    {aiSuggestions.accessoryIdeas?.length > 0 && (
                      <div>
                        <div style={{ fontSize: 10, color: "rgba(196,163,90,0.6)", letterSpacing: "0.1em", marginBottom: 6 }}>ACCESSORY IDEAS</div>
                        {aiSuggestions.accessoryIdeas.map((a, i) => (
                          <div key={i} style={{ fontSize: 12, color: "rgba(245,237,216,0.65)", padding: "5px 10px", display: "flex", gap: 8 }}>
                            <span style={{ color: "#C4A35A" }}>✦</span>{a}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* CONTROLS PANEL */}
            {activePanel === "controls" && (
              <div>
                <div style={{ fontSize: 11, color: "rgba(245,237,216,0.35)", letterSpacing: "0.1em", marginBottom: 14 }}>
                  KEYBOARD SHORTCUTS
                </div>
                {[
                  ["← → ↑ ↓", "Move selected furniture"],
                  ["R", "Rotate 45°"],
                  ["Delete / ⌫", "Remove selected"],
                  ["Esc", "Deselect"],
                  ["Click", "Select furniture"],
                  ["Drag", "Orbit camera"],
                  ["Scroll", "Zoom in/out"],
                ].map(([key, desc]) => (
                  <div key={key} style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "9px 0", borderBottom: "1px solid rgba(200,170,120,0.08)"
                  }}>
                    <span style={{
                      fontFamily: "monospace", fontSize: 11,
                      background: "rgba(196,163,90,0.12)", border: "1px solid rgba(196,163,90,0.25)",
                      borderRadius: 5, padding: "3px 7px", color: "#C4A35A", minWidth: 80,
                      textAlign: "center"
                    }}>{key}</span>
                    <span style={{ fontSize: 12, color: "rgba(245,237,216,0.6)" }}>{desc}</span>
                  </div>
                ))}

                <div style={{ marginTop: 20, padding: 12, borderRadius: 10, background: "rgba(196,163,90,0.06)", border: "1px solid rgba(196,163,90,0.2)" }}>
                  <div style={{ fontSize: 11, color: "#C4A35A", marginBottom: 8 }}>ROOM STATS</div>
                  <div style={{ fontSize: 12, color: "rgba(245,237,216,0.6)", lineHeight: 2 }}>
                    🏠 Room: 10m × 10m × 5m<br />
                    🛋️ Furniture pieces: {furniture.length}<br />
                    🎨 Style: {activeStyle}<br />
                    ✨ AI: Claude Sonnet
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateX(-50%) translateY(-5px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(196,163,90,0.3); border-radius: 2px; }
      `}</style>
    </div>
  );
}

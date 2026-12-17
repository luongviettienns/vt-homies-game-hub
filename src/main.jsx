import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { io } from "socket.io-client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Clone, OrbitControls, Stars, useGLTF } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  Vignette,
  Noise,
} from "@react-three/postprocessing";
import * as THREE from "three";
import "./styles.css";

const CHARACTERS = [
  [
    "nova",
    "Nova Vale",
    "NV",
    "violet",
    { hair: "dark", glasses: false, mask: false, costume: "red", hat: false },
  ],
  [
    "atlas",
    "Atlas Rook",
    "AR",
    "orange",
    { hair: "dark", glasses: false, mask: false, costume: "blue", hat: true },
  ],
  [
    "lumen",
    "Lumen Park",
    "LP",
    "gold",
    {
      hair: "light",
      glasses: true,
      mask: false,
      costume: "yellow",
      hat: false,
    },
  ],
  [
    "raven",
    "Raven Sable",
    "RS",
    "indigo",
    { hair: "dark", glasses: false, mask: true, costume: "black", hat: false },
  ],
  [
    "mira",
    "Mira Quill",
    "MQ",
    "rose",
    { hair: "light", glasses: false, mask: false, costume: "pink", hat: false },
  ],
  [
    "bolt",
    "Bolt Reyes",
    "BR",
    "cyan",
    { hair: "dark", glasses: true, mask: false, costume: "blue", hat: false },
  ],
  [
    "echo",
    "Echo Wren",
    "EW",
    "teal",
    { hair: "light", glasses: false, mask: true, costume: "green", hat: false },
  ],
  [
    "solar",
    "Solar Finch",
    "SF",
    "amber",
    {
      hair: "light",
      glasses: false,
      mask: false,
      costume: "yellow",
      hat: true,
    },
  ],
  [
    "onyx",
    "Onyx Reed",
    "OR",
    "slate",
    { hair: "dark", glasses: true, mask: true, costume: "black", hat: false },
  ],
  [
    "pixel",
    "Pixel Hart",
    "PH",
    "lime",
    { hair: "dark", glasses: false, mask: false, costume: "green", hat: false },
  ],
  [
    "comet",
    "Comet Fox",
    "CF",
    "coral",
    { hair: "light", glasses: false, mask: false, costume: "red", hat: false },
  ],
  [
    "vanta",
    "Vanta Cruz",
    "VC",
    "plum",
    { hair: "dark", glasses: false, mask: true, costume: "purple", hat: true },
  ],
  [
    "sage",
    "Sage Bloom",
    "SB",
    "mint",
    { hair: "light", glasses: true, mask: false, costume: "green", hat: false },
  ],
  [
    "drift",
    "Drift Cole",
    "DC",
    "blue",
    { hair: "dark", glasses: false, mask: false, costume: "blue", hat: false },
  ],
  [
    "ember",
    "Ember Shaw",
    "ES",
    "red",
    { hair: "dark", glasses: false, mask: false, costume: "red", hat: false },
  ],
  [
    "iris",
    "Iris Moon",
    "IM",
    "lavender",
    {
      hair: "light",
      glasses: false,
      mask: false,
      costume: "purple",
      hat: false,
    },
  ],
  [
    "jett",
    "Jett Moss",
    "JM",
    "green",
    { hair: "dark", glasses: true, mask: false, costume: "green", hat: true },
  ],
  [
    "cinder",
    "Cinder Ray",
    "CR",
    "copper",
    {
      hair: "light",
      glasses: false,
      mask: true,
      costume: "orange",
      hat: false,
    },
  ],
  [
    "halo",
    "Halo Wynn",
    "HW",
    "white",
    { hair: "light", glasses: true, mask: false, costume: "white", hat: false },
  ],
  [
    "frost",
    "Frost Lane",
    "FL",
    "ice",
    { hair: "light", glasses: false, mask: false, costume: "blue", hat: true },
  ],
  [
    "zephyr",
    "Zephyr King",
    "ZK",
    "sky",
    { hair: "dark", glasses: false, mask: false, costume: "cyan", hat: false },
  ],
  [
    "orbit",
    "Orbit Dane",
    "OD",
    "pink",
    { hair: "dark", glasses: true, mask: false, costume: "pink", hat: false },
  ],
  [
    "rune",
    "Rune Ash",
    "RA",
    "purple",
    { hair: "dark", glasses: false, mask: true, costume: "purple", hat: false },
  ],
  [
    "terra",
    "Terra Knox",
    "TK",
    "khaki",
    { hair: "light", glasses: false, mask: false, costume: "green", hat: true },
  ],
].map(([id, name, initials, accent, attrs]) => ({
  id,
  name,
  initials,
  accent,
  attrs,
}));
const QUESTIONS = [
  ["Appearance", "Does this character have dark hair?", "hair", "dark"],
  ["Style", "Are they wearing glasses?", "glasses", true],
  ["Style", "Are they wearing a mask?", "mask", true],
  ["Costume", "Is their costume red?", "costume", "red"],
  ["Accessories", "Are they wearing a hat?", "hat", true],
];
const names = ["Mina", "Khoa", "Linh", "TÃ¹ng"];
function Avatar({ initials, accent = "violet" }) {
  return <span className={"avatar " + accent}>{initials}</span>;
}
function CharacterMesh({player,index,total,onInteract}){const group=useRef(null);const [hover,setHover]=useState(false);const angle=index*2*Math.PI/Math.max(total,1);const colors={violet:'#7c5aa6',orange:'#b5673e',gold:'#c59b4b',indigo:'#63508f',rose:'#b76676',cyan:'#4e9fb0',teal:'#4d9b88',amber:'#c59b4b',plum:'#805b9b'};const accent=colors[player.accent]||'#6f7f9b';useFrame((state,d)=>{if(group.current){group.current.position.y=.98+Math.sin(state.clock.elapsedTime*1.6+index)*.012;group.current.rotation.y=-angle+Math.PI;const scale=hover?1.04:1;group.current.scale.lerp(new THREE.Vector3(scale,scale,scale),Math.min(1,d*10))}});return <group ref={group} position={[Math.cos(angle)*2.45,.98,Math.sin(angle)*2.45]} onPointerOver={()=>setHover(true)} onPointerOut={()=>setHover(false)} onClick={()=>onInteract?.(player.name)}><mesh position={[0,.72,0]} castShadow><capsuleGeometry args={[.28,.65,8,16]}/><meshStandardMaterial color={accent} roughness={.62}/></mesh><mesh position={[0,1.35,0]} castShadow><sphereGeometry args={[.3,20,16]}/><meshStandardMaterial color="#bd8669" roughness={.7}/></mesh><mesh position={[0,1.55,0]} castShadow><sphereGeometry args={[.31,.22,.3,16]}/><meshStandardMaterial color="#191b24" roughness={.8}/></mesh><mesh position={[-.17,.42,.22]} rotation={[Math.PI/2,0,-.12]} castShadow><capsuleGeometry args={[.1,.52,8,12]}/><meshStandardMaterial color="#202b3a" roughness={.8}/></mesh><mesh position={[.17,.42,.22]} rotation={[Math.PI/2,0,.12]} castShadow><capsuleGeometry args={[.1,.52,8,12]}/><meshStandardMaterial color="#202b3a" roughness={.8}/></mesh></group>}
useGLTF.preload("/hero_character.glb");
function CameraRig({ view }) {
  useFrame(({ camera }) => {
    if (view === "first") camera.lookAt(0, 1.45, 0);
  });
  return null;
}
function ParticleField({ count = 100 }) {
  const ref = useRef(null);
  const positions = useMemo(
    () =>
      Float32Array.from({ length: count * 3 }, () => (Math.random() - 0.5) * 8),
    [count],
  );
  useFrame((_, d) => {
    if (ref.current) {
      ref.current.rotation.y += d * 0.025;
      ref.current.rotation.x += d * 0.008;
    }
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#d5a06a"
        size={0.025}
        transparent
        opacity={0.55}
        sizeAttenuation
      />
    </points>
  );
}
function WeatherField({ weather, quality }) {
  const count =
    quality === "ULTRA"
      ? 420
      : quality === "HIGH"
        ? 240
        : quality === "MED"
          ? 110
          : 35;
  const ref = useRef(null);
  const positions = useMemo(
    () =>
      Float32Array.from({ length: count * 3 }, (_, i) =>
        i % 3 === 0
          ? (Math.random() - 0.5) * 11
          : i % 3 === 1
            ? Math.random() * 6 + 0.8
            : (Math.random() - 0.5) * 8,
      ),
    [count],
  );
  useFrame((_, d) => {
    if (!ref.current) return;
    const p = ref.current.geometry.attributes.position.array;
    for (let i = 1; i < p.length; i += 3) {
      p[i] -= d * (weather === "SNOW" ? 0.7 : weather === "RAIN" ? 4 : 0);
      if (p[i] < 0.35) p[i] = 6.5;
    }
  });
  if (weather === "CLEAR" || weather === "FOG") return null;
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={weather === "SNOW" ? "#eef8ff" : "#8ed9ff"}
        size={weather === "SNOW" ? 0.07 : 0.035}
        transparent
        opacity={weather === "SNOW" ? 0.8 : 0.48}
        sizeAttenuation
      />
    </points>
  );
}
function CardDeck({ high }) {
  return (
    <group position={[0, 0.94, -0.15]} rotation={[-0.08, 0, 0.04]}>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh
          key={i}
          position={[(i - 3) * 0.018, i * 0.012, i * 0.012]}
          castShadow
        >
          <boxGeometry args={[0.82, 0.035, 1.18]} />
          <meshStandardMaterial
            color={i === 6 ? "#d8b47b" : "#f0e5cd"}
            roughness={0.32}
            metalness={0.12}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.07, 0.03]}>
        <boxGeometry args={[0.68, 0.008, 1.02]} />
        <meshBasicMaterial color={high ? "#75d9ff" : "#d5a06a"} />
      </mesh>
    </group>
  );
}
function CinematicSet({quality,timeOfDay,weather}){const high=quality==='HIGH'||quality==='ULTRA';const night=timeOfDay==='NIGHT';const outdoor=weather!=='CLEAR';return <group><mesh receiveShadow position={[0,3,-5]}><boxGeometry args={[14,6,.3]}/><meshStandardMaterial color={night?'#111b24':'#304c5d'} roughness={.78} metalness={.32}/></mesh><mesh position={[0,3.5,-4.8]}><planeGeometry args={[8.8,3.8]}/><meshStandardMaterial color={night?'#071321':'#7ca6b8'} emissive={night?'#071321':'#31576b'} emissiveIntensity={night?1.2:.25} roughness={1}/></mesh>{night&&<><mesh position={[3.2,4.4,-4.65]}><sphereGeometry args={[.55,24,16]}/><meshBasicMaterial color="#fff0c5"/></mesh><Stars radius={10} depth={5} count={high?450:160} factor={2} saturation={.2} fade speed={.15}/></>}{[-4.8,4.8].map(x=><group key={x}><mesh position={[x,2.25,-4.55]} castShadow><boxGeometry args={[.3,4.5,.25]}/><meshStandardMaterial color="#182532" roughness={.45} metalness={.65}/></mesh><mesh position={[x,4.42,-4.34]}><boxGeometry args={[.08,.08,1.2]}/><meshBasicMaterial color="#75d9ff"/></mesh></group>)}<mesh position={[0,3.8,-4.58]}><boxGeometry args={[3.2,1.1,.08]}/><meshStandardMaterial color="#16232d" emissive="#0a3443" emissiveIntensity={high?2.4:1.1} metalness={.55} roughness={.35}/></mesh><pointLight position={[0,3.7,-3.8]} color="#4ac8e8" intensity={high?8:3} distance={8}/><pointLight position={[0,4,-1]} color="#d5a06a" intensity={high?5:2} distance={7}/>{outdoor&&<group position={[0,-.1,-5]}>{[-5,-3.5,3.2,5].map((x,i)=><mesh key={i} position={[x,1.3+(i%2)*.5,0]} castShadow><coneGeometry args={[1.2,.9+(i%2)*.6,7]}/><meshStandardMaterial color={weather==='SNOW'?'#c9d7d5':'#183c35'} roughness={.95}/></mesh>)}</group>}</group>}
function TableScene({players,quality,onInteract,view,timeOfDay,weather}){const night=timeOfDay==='NIGHT';const high=quality==='HIGH'||quality==='ULTRA';const weatherFog=weather==='FOG';const seats=[[-2.45,.98,0,Math.PI/2],[2.45,.98,0,-Math.PI/2],[0,.98,-2.45,0],[0,.98,2.45,Math.PI]];return <Canvas shadows dpr={quality==='ULTRA'?1.5:quality==='HIGH'?1.25:1} camera={{position:view==='first'?[0,2.05,4.7]:[0,5.7,7.6],fov:view==='first'?62:48}} gl={{antialias:true,powerPreference:high?'high-performance':'default',toneMapping:THREE.ACESFilmicToneMapping}}><color attach="background" args={[night?'#09111b':'#8caebc']}/><fog attach="fog" args={[weatherFog?'#93a5aa':night?'#09111b':'#8caebc',weatherFog?4:8,weatherFog?15:22]}/><ambientLight intensity={night?.7:1.25}/><directionalLight castShadow position={[-4,7,3]} intensity={night?2.4:4.2} color={night?'#ffd4a0':'#fff3d6'} shadow-mapSize={[2048,2048]}/><pointLight position={[0,2.5,0]} intensity={night?18:8} color="#d5a06a" distance={6}/><pointLight position={[-3,3,-3]} intensity={8} color="#6ca9c7" distance={7}/><CameraRig view={view}/><CinematicSet quality={quality} timeOfDay={timeOfDay} weather={weather}/><group><mesh receiveShadow rotation={[-Math.PI/2,0,0]} position={[0,-.04,0]}><circleGeometry args={[8,64]}/><meshStandardMaterial color="#3a3028" roughness={.82} metalness={.05}/></mesh><mesh receiveShadow position={[0,2.7,-6]}><boxGeometry args={[16,5.5,.25]}/><meshStandardMaterial color="#26343a" roughness={.9}/></mesh>{seats.map(([x,y,z,r],i)=><group key={i} position={[x,0,z]} rotation={[0,r,0]}><mesh position={[0,.38,0]} castShadow><boxGeometry args={[.8,.16,.9]}/><meshStandardMaterial color="#775342" roughness={.72}/></mesh><mesh position={[0,.88,-.32]} castShadow><boxGeometry args={[.82,1.05,.14]}/><meshStandardMaterial color="#5b3b32" roughness={.78}/></mesh><mesh position={[-.3,.18,0]} castShadow><cylinderGeometry args={[.055,.07,.38,12]}/><meshStandardMaterial color="#30251f" roughness={.5} metalness={.3}/></mesh><mesh position={[.3,.18,0]} castShadow><cylinderGeometry args={[.055,.07,.38,12]}/><meshStandardMaterial color="#30251f" roughness={.5} metalness={.3}/></mesh></group>)}<mesh castShadow receiveShadow position={[0,.7,0]}><cylinderGeometry args={[2.42,2.55,.38,64]}/><meshStandardMaterial color="#2d211b" roughness={.4} metalness={.18}/></mesh><mesh castShadow receiveShadow position={[0,.93,0]}><cylinderGeometry args={[2.25,2.25,.12,64]}/><meshStandardMaterial color="#91633c" roughness={.5} metalness={.06}/></mesh><mesh position={[0,.997,0]}><torusGeometry args={[1.78,.035,16,64]}/><meshStandardMaterial color="#d6a15e" emissive="#5f3d20" emissiveIntensity={high?1.4:.6} metalness={.8} roughness={.28}/></mesh><mesh castShadow position={[0,.35,0]}><cylinderGeometry args={[.55,.78,.65,32]}/><meshStandardMaterial color="#3a2920" roughness={.55} metalness={.35}/></mesh><CardDeck high={high}/>{players.slice(0,4).map((p,i)=><CharacterMesh key={p.name} player={p} index={i} total={players.length} onInteract={onInteract}/>)}<ParticleField count={quality==='ULTRA'?120:quality==='HIGH'?70:25}/><WeatherField weather={weather} quality={quality}/></group><OrbitControls enabled={view!=='first'} enablePan={false} minDistance={5.5} maxDistance={11} minPolarAngle={.65} maxPolarAngle={1.25}/>{high&&<EffectComposer multisampling={quality==='ULTRA'?4:2}><Bloom intensity={.22} luminanceThreshold={.7} mipmapBlur/><Vignette eskil={false} offset={.2} darkness={.45}/><Noise opacity={.015}/></EffectComposer>}</Canvas>}
function GameRoomScene({ players, quality }) {
  const [timeOfDay, setTimeOfDay] = useState("NIGHT");
  const [weather, setWeather] = useState("CLEAR");
  const [emote, setEmote] = useState(null);
  const [view, setView] = useState("first");
  const [hudVisible, setHudVisible] = useState(true);
  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.key.toLowerCase() === "h" &&
        !["INPUT", "SELECT", "TEXTAREA"].includes(
          document.activeElement?.tagName,
        )
      )
        setHudVisible((v) => !v);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  const sound = () => {
    try {
      const c = new AudioContext(),
        o = c.createOscillator(),
        g = c.createGain();
      o.frequency.value = 520;
      o.type = "sine";
      g.gain.setValueAtTime(0.08, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.25);
      o.connect(g).connect(c.destination);
      o.start();
      o.stop(c.currentTime + 0.25);
    } catch {}
  };
  const interact = (name) => {
    setEmote(name.toUpperCase() + " S?N SANG");
    sound();
    setTimeout(() => setEmote(null), 1200);
  };
  return (
    <section
      className={
        "room-scene " +
        quality.toLowerCase() +
        " weather-" +
        weather.toLowerCase() +
        (hudVisible ? "" : " hud-hidden")
      }
    >
      <div className="scene-toolbar">
        <span className="eyebrow">
          BAN XA HOI 3D /{" "}
          {view === "first" ? "GOC NHIN THU NHAT" : "CAMERA QUAN DAO"}
        </span>
        <div className="emotes">
          <select
            className="time-select"
            aria-label="Thoi gian boi canh"
            value={timeOfDay}
            onChange={(e) => setTimeOfDay(e.target.value)}
          >
            <option value="NIGHT">DEM</option>
            <option value="DAY">NGAY</option>
          </select>
          <select
            className="weather-select"
            aria-label="Thoi tiet"
            value={weather}
            onChange={(e) => setWeather(e.target.value)}
          >
            <option value="CLEAR">TROI QUANG</option>
            <option value="RAIN">MUA</option>
            <option value="SNOW">TUYET</option>
            <option value="FOG">SUONG MU</option>
          </select>
          <button
            className="hud-toggle"
            aria-label="Toggle HUD"
            onClick={() => setHudVisible((v) => !v)}
          >
            HUD {hudVisible ? "BAT" : "TAT"}
          </button>
          <button
            className="view-toggle"
            onClick={() => setView(view === "first" ? "orbit" : "first")}
          >
            {view === "first" ? "CAMERA QUAN DAO" : "GOC NHIN THU NHAT"}
          </button>
          {hudVisible &&
            ["VAY", "CO VU", "VO TAY", "?"].map((x) => (
              <button
                key={x}
                onClick={() => {
                  setEmote(x);
                  sound();
                  setTimeout(() => setEmote(null), 1200);
                }}
              >
                {x}
              </button>
            ))}
        </div>
      </div>
      <TableScene
        players={players}
        quality={quality}
        timeOfDay={timeOfDay}
        weather={weather}
        view={view}
        onInteract={interact}
      />
      {emote && hudVisible && <strong className="scene-emote">{emote}</strong>}
    </section>
  );
}
function App() {
  const [screen, setScreen] = useState("home");
  const [name, setName] = useState("Mina");
  const [room, setRoom] = useState("");
  const [players, setPlayers] = useState([
    { name: "Mina", initials: "MI", accent: "violet", ready: true },
    { name: "Khoa", initials: "KH", accent: "orange", ready: true },
  ]);
  const [turn, setTurn] = useState(0);
  const [target, setTarget] = useState(1);
  const [secret] = useState(CHARACTERS[4]);
  const [eliminated, setEliminated] = useState([]);
  const [question, setQuestion] = useState("");
  const [feed, setFeed] = useState([]);
  const [score, setScore] = useState(0);
  const [quality, setQuality] = useState("MED");
  const socket = useMemo(
    () => io("http://localhost:3000", { autoConnect: false }),
    [],
  );
  useEffect(() => {
    socket.on("room:update", (data) => {
      setRoom(data.code);
      setPlayers(
        data.players.map((p, i) => ({
          ...p,
          initials: p.name.slice(0, 2).toUpperCase(),
          accent: ["violet", "orange", "teal", "rose"][i],
        })),
      );
      if (data.game) {
        setScreen("game");
        setTurn(data.game.playerIds.indexOf(data.game.turnPlayerId));
      }
    });
    socket.on("room:error", (e) =>
      setFeed((f) => [{ q: e.message, yes: false }, ...f]),
    );
    return () => socket.disconnect();
  }, [socket]);
  const candidates = useMemo(
    () => CHARACTERS.filter((c) => !eliminated.includes(c.id)),
    [eliminated],
  );
  function enter() {
    setRoom(String(Math.floor(1000 + Math.random() * 8999)));
    setScreen("lobby");
    if (socket.disconnected) {
      socket.connect();
      socket.emit("room:create", { name });
    }
  }
  function start() {
    setScreen("game");
    socket.connected && socket.emit("game:start");
  }
  function joinRoom() {
    setScreen("lobby");
    if (socket.disconnected) socket.connect();
    setTimeout(() => socket.emit("room:join", { code: room, name }), 50);
  }
  function ask() {
    if (!question) return;
    const q = QUESTIONS.find((x) => x[1] === question);
    const yes = Boolean(secret.attrs[q[2]] === q[3]);
    setFeed((f) => [{ q: question, yes }, ...f].slice(0, 5));
    setQuestion("");
    setTurn((turn + 1) % players.length);
    if (socket.connected)
      socket.emit("game:question", {
        targetPlayerId: players[target]?.id,
        question: { attribute: q[2], value: q[3] },
      });
  }
  function guess(id) {
    const c = id === secret.id;
    if (c) setScore(score + 100);
    else setScore(score - 25);
    setFeed((f) => [
      {
        q: c ? "Correct guess. +100 points" : "That guess missed. -25 points",
        yes: c,
      },
      ...f,
    ]);
    setTurn((turn + 1) % players.length);
    if (socket.connected)
      socket.emit("game:guess", {
        targetPlayerId: players[target]?.id,
        characterId: id,
      });
  }
  return (
    <div className="app">
      <header>
        <div className="brand">
          <span className="brandmark">VT</span>
          <span>
            <b>VT & HOMIES</b>
            <small>PRIVATE GAME SPACE</small>
          </span>
        </div>
        <div className="top-actions">
          <span className="online">
            <i /> ONLINE
          </span>
          <button className="ghost" onClick={() => setScreen("home")}>
            Exit
          </button>
        </div>
      </header>
      {screen === "home" && (
        <main className="hero">
          <div className="eyebrow">VTH GAME HUB / 01</div>
          <h1>
            Read the room.
            <br />
            <em>Find the legend.</em>
          </h1>
          <p className="lede">
            A social deduction game for the people who know you best. Ask smart
            questions, read the tells, and find every secret identity.
          </p>
          <div className="home-actions">
            <button className="primary" onClick={enter}>
              Create a room <span>?</span>
            </button>
            <button
              className="secondary"
              onClick={() => {
                setRoom("");
                setScreen("join");
              }}
            >
              Join with code
            </button>
          </div>
          <div className="hero-note">
            <span>24</span> ORIGINAL LEGENDS <span>Â·</span> 2Â–4 PLAYERS{" "}
            <span>Â·</span> 15 MINUTES
          </div>
          <div className="showcase">
            {CHARACTERS.slice(0, 5).map((c) => (
              <div className={"show-card " + c.accent} key={c.id}>
                <strong>{c.initials}</strong>
                <small>{c.name}</small>
              </div>
            ))}
          </div>
        </main>
      )}
      {screen === "join" && (
        <main className="center">
          <div className="panel narrow">
            <div className="eyebrow">JOIN A ROOM</div>
            <h2>Bring your best questions.</h2>
            <label>
              Nickname
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </label>
            <label>
              Room code
              <input
                value={room}
                onChange={(e) => setRoom(e.target.value.toUpperCase())}
                placeholder="e.g. 4K8M"
                maxLength="4"
              />
            </label>
            <button className="primary wide" onClick={joinRoom}>
              Enter room <span>?</span>
            </button>
            <button className="text-btn" onClick={() => setScreen("home")}>
              Back to hub
            </button>
          </div>
        </main>
      )}
      {screen === "lobby" && (
        <main className="center">
          <div className="panel lobby">
            <div className="lobby-head">
              <div>
                <div className="eyebrow">ROOM S?N Sï¿½NG</div>
                <h2>THE MIDNIGHT CLUB</h2>
              </div>
              <div className="room-code">
                <small>ROOM CODE</small>
                <b>{room || "7H2P"}</b>
                <button onClick={() => navigator.clipboard?.writeText(room)}>
                  COPY
                </button>
              </div>
            </div>
            <div className="player-list">
              {players.map((p, i) => (
                <div className="player" key={p.name}>
                  <Avatar initials={p.initials} accent={p.accent} />
                  <div>
                    <b>
                      {p.name}
                      {i === 0 && <span className="host">HOST</span>}
                    </b>
                    <small>
                      {p.ready ? "S?N Sï¿½NG TO PLAY" : "CHOOSING A NAME"}
                    </small>
                  </div>
                  <span className="ready">{p.ready ? "?" : ""}</span>
                </div>
              ))}
              <div className="player empty">
                <span className="add">+</span>
                <span>Waiting for a friendÂ…</span>
              </div>
            </div>
            <div className="lobby-foot">
              <span className="muted">Share the code with 1Â–2 friends</span>
              <button className="primary" onClick={start}>
                Start game <span>?</span>
              </button>
            </div>
          </div>
        </main>
      )}
      {screen === "game" && (
        <main className="game game-fullscreen">
          <div className="gamebar">
            <div>
              <div className="eyebrow">
                Vï¿½NG 01 <span>/</span> Bï¿½ M?T C?A B?N AN TOï¿½N
              </div>
              <h2>Tï¿½m nhï¿½n v?t c?a h?</h2>
            </div>
            <div className="quality">
              <small>ï¿½? H?A</small>
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value)}
              >
                <option value="LOW">TH?P</option>
                <option value="MED">V?A</option>
                <option value="HIGH">CAO</option>
                <option value="ULTRA">T?I ï¿½A</option>
              </select>
            </div>
          </div>
          <GameRoomScene players={players} quality={quality} />
          <div className="players">
            {players.map((p, i) => (
              <div
                className={"player-chip " + (turn === i ? "active" : "")}
                key={p.name}
              >
                <Avatar initials={p.initials} accent={p.accent} />
                <span>
                  <b>{p.name}</b>
                  <small>
                    {i === 0 ? "B?N" : "ï¿½?I TH?"} Â·{" "}
                    {i === turn ? "B?NR TURN" : "ï¿½ANG CH?"}
                  </small>
                </span>
                <strong>{i === 0 ? score : i === 1 ? "Â—" : "Â—"}</strong>
              </div>
            ))}
          </div>
          <div className="game-layout">
            <section className="board-panel">
              <div className="board-head">
                <div>
                  <span className="eyebrow">Cï¿½C NHï¿½N V?T</span>
                  <h3>H? lï¿½ ai?</h3>
                </div>
                <span className="count">{candidates.length} / 24 cï¿½n l?i</span>
              </div>
              <div className="board">
                {CHARACTERS.map((c) => (
                  <button
                    className={
                      "character " +
                      (eliminated.includes(c.id) ? "eliminated" : "")
                    }
                    key={c.id}
                    onClick={() => guess(c.id)}
                    aria-label={"ÄoÃ¡n " + c.name}
                  >
                    <div className={"portrait " + c.accent}>
                      <strong>{c.initials}</strong>
                      <i />
                    </div>
                    <span>{c.name}</span>
                    {eliminated.includes(c.id) && <b className="x">Ã—</b>}
                  </button>
                ))}
              </div>
            </section>
            <aside className="side-panel">
              <div className="turn-card">
                <div className="turn-icon">?</div>
                <div>
                  <small>{turn === 0 ? "B?NR TURN" : "ï¿½?I TH? TURN"}</small>
                  <b>{turn === 0 ? "ï¿½?t cï¿½u h?i" : "ï¿½ang ch? tr? l?iÂ…"}</b>
                </div>
              </div>
              <div className="question-box">
                <div className="eyebrow">
                  H?I V?{" "}
                  {(players[target] || players[0])?.name?.toUpperCase() ||
                    "ï¿½?I TH?"}
                </div>
                <h3>Th?c hi?n nu?c di</h3>
                <select
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                >
                  <option value="">Ch?n cï¿½u h?i cï¿½ / khï¿½ng</option>
                  {QUESTIONS.map((q) => (
                    <option key={q[1]}>{q[1]}</option>
                  ))}
                </select>
                <button
                  className="primary wide"
                  disabled={!question || turn !== 0}
                  onClick={ask}
                >
                  Äáº·t cÃ¢u há»i <span>?</span>
                </button>
              </div>
              <div className="feed">
                <div className="eyebrow">H?I THO?I Bï¿½N</div>
                {feed.length === 0 ? (
                  <p className="muted">
                    Cï¿½u tr? l?i vï¿½ d? doï¿½n s? xu?t hi?n ? dï¿½y.
                  </p>
                ) : (
                  feed.map((f, i) => (
                    <div className="feed-item" key={i}>
                      <span className={f.yes ? "yes" : "no"}>
                        {f.yes ? "Cï¿½" : "KHï¿½NG"}
                      </span>
                      <span>{f.q}</span>
                    </div>
                  ))
                )}
              </div>
              <button
                className="text-btn"
                onClick={() =>
                  setEliminated([
                    ...new Set([
                      ...eliminated,
                      ...CHARACTERS.filter(
                        (c) =>
                          question &&
                          c.attrs[
                            QUESTIONS.find((q) => q[1] === question)?.[2]
                          ] !== QUESTIONS.find((q) => q[1] === question)?.[3],
                      ).map((c) => c.id),
                    ]),
                  ])
                }
              >
                Lo?i th? theo cï¿½u tr? l?i g?n nh?t
              </button>
            </aside>
          </div>
        </main>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);


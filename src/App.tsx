import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Pause, 
  ChevronRight, 
  RotateCcw, 
  HelpCircle, 
  Settings, 
  Layers, 
  Terminal, 
  Flame, 
  Tv, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  Brain, 
  Network,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import NfaVisualizer from "./components/NfaVisualizer";
import DfaVisualizer from "./components/DfaVisualizer";
import SubsetTable from "./components/SubsetTable";
import EducationalPanel from "./components/EducationalPanel";
import EducationalDashboard from "./components/EducationalDashboard";
import { Timeline } from "./types";

// Helper function to calculate active NFA transition edges for highlights
function getNextNfaStates(currentStates: string[], chr: string, epsilonModeOn: boolean): { next: string[]; triggeredEdges: string[] } {
  const nextSet = new Set<string>();
  const edges: string[] = [];

  currentStates.forEach((state) => {
    if (state === "q0") {
      if (chr === "0") {
        nextSet.add("q0");
        nextSet.add("q1");
        edges.push("q0-0-q0");
        edges.push("q0-0-q1");
      } else if (chr === "1") {
        nextSet.add("q0");
        edges.push("q0-1-q0");
      }
    } else if (state === "q1") {
      if (chr === "1") {
        nextSet.add("q2");
        edges.push("q1-1-q2");
      }
    }
    // q2 itself has no direct transitions on binary input
  });

  const nextStatesList = Array.from(nextSet);
  if (epsilonModeOn) {
    // If q2 is active, epsilon transition q2 --ε--> q0 resolves automatically
    if (nextStatesList.includes("q2") && !nextStatesList.includes("q0")) {
      nextStatesList.push("q0");
      edges.push("q2-eps-q0");
    }
  }

  return { next: nextStatesList, triggeredEdges: edges };
}

// Helper to update active parallel timelines
function calculateNextTimelines(
  currentTimelines: Timeline[],
  symbol: string,
  epsilonModeOn: boolean
): Timeline[] {
  const nextTimelines: Timeline[] = [];

  currentTimelines.forEach((tl) => {
    if (tl.status !== "active") {
      nextTimelines.push(tl);
      return;
    }

    const state = tl.path[tl.path.length - 1];

    if (state === "q0") {
      if (symbol === "0") {
        nextTimelines.push({
          id: `${tl.id}-0a`,
          name: `${tl.name} (Rama 0.A)`,
          path: [...tl.path, "q0"],
          status: "active",
          lastLabel: `0 → q0`,
        });
        nextTimelines.push({
          id: `${tl.id}-0b`,
          name: `${tl.name === "Cronograma Alfa" ? "Reflejo de Universos" : tl.name} (Fisión 0.B)`,
          path: [...tl.path, "q1"],
          status: "active",
          lastLabel: `0 → q1`,
        });
      } else if (symbol === "1") {
        nextTimelines.push({
          id: `${tl.id}-1`,
          name: tl.name,
          path: [...tl.path, "q0"],
          status: "active",
          lastLabel: `1 → q0`,
        });
      } else {
        nextTimelines.push({
          ...tl,
          status: "dead",
          lastLabel: "colapso por símbolo",
        });
      }
    } else if (state === "q1") {
      if (symbol === "1") {
        if (epsilonModeOn) {
          nextTimelines.push({
            id: `${tl.id}-2a`,
            name: `${tl.name} (Línea de Éxito q2)`,
            path: [...tl.path, "q2"],
            status: "active",
            lastLabel: `1 → q2`,
          });
          nextTimelines.push({
            id: `${tl.id}-2b`,
            name: `${tl.name} (Túnel ε → q0)`,
            path: [...tl.path, "q2", "q0"],
            status: "active",
            lastLabel: `ε → q0`,
          });
        } else {
          nextTimelines.push({
            id: `${tl.id}-2`,
            name: `${tl.name} (Éxito q2)`,
            path: [...tl.path, "q2"],
            status: "active",
            lastLabel: `1 → q2`,
          });
        }
      } else {
        nextTimelines.push({
          ...tl,
          status: "dead",
          lastLabel: "colapso (sin 0 en q1)",
        });
      }
    } else if (state === "q2") {
      nextTimelines.push({
        ...tl,
        status: "dead",
        lastLabel: "colapso (q2 sin salida)",
      });
    }
  });

  return nextTimelines;
}

export default function App() {
  const [inputString, setInputString] = useState<string>("0101");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [epsilonMode, setEpsilonMode] = useState<boolean>(false);
  
  // Simulation States
  const [currentStep, setCurrentStep] = useState<number>(-1); // -1 is start position before consuming input
  const [activeStates, setActiveStates] = useState<string[]>(["q0"]);
  const [animatingEdges, setAnimatingEdges] = useState<string[]>([]);
  const [steps, setSteps] = useState<Array<{ stepIndex: number; activeStates: string[]; symbolRead: string | null }>>([]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<number>(1500); // ms per step
  
  // Multiverse Timeline tracker
  const [activeTimelines, setActiveTimelines] = useState<Timeline[]>([
    { id: "t-init", name: "Cronograma Alfa", path: ["q0"], status: "active" }
  ]);

  // UI layout helper state
  const [showDfaSection, setShowDfaSection] = useState<boolean>(true);
  const [aiTrigger, setAiTrigger] = useState<number>(0);
  
  // Auto simulation timer handle
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Validate only "0" and "1"
  const handleStringChange = (val: string) => {
    setActiveStates(["q0"]);
    setCurrentStep(-1);
    setSteps([]);
    setAnimatingEdges([]);
    setActiveTimelines([
      { id: "t-init", name: "Cronograma Alfa", path: ["q0"], status: "active" }
    ]);
    setIsPlaying(false);

    const clean = val.replace(/[^01]/g, "");
    if (val !== clean) {
      setErrorMessage("¡Advertencia: El AFND solo opera bajo alfabeto binario Σ = {0, 1}!");
    } else {
      setErrorMessage("");
    }
    setInputString(clean);
  };

  // Reset function
  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(-1);
    setActiveStates(["q0"]);
    setAnimatingEdges([]);
    setSteps([]);
    setActiveTimelines([
      { id: "t-init", name: "Cronograma Alfa", path: ["q0"], status: "active" }
    ]);
    setAiTrigger(0);
  };

  // Step-by-step logic
  const handleStepForward = () => {
    if (inputString.length === 0) return;
    
    const nextStep = currentStep + 1;
    if (nextStep >= inputString.length) {
      setIsPlaying(false);
      return;
    }

    const chr = inputString[nextStep];
    const { next, triggeredEdges } = getNextNfaStates(activeStates, chr, epsilonMode);
    const nextTimelines = calculateNextTimelines(activeTimelines, chr, epsilonMode);

    setSteps((prev) => [
      ...prev,
      { stepIndex: nextStep, activeStates: next, symbolRead: chr }
    ]);
    setActiveStates(next);
    setAnimatingEdges(triggeredEdges);
    setActiveTimelines(nextTimelines);
    setCurrentStep(nextStep);
    setAiTrigger((prev) => prev + 1);
  };

  // Run automatically
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setTimeout(() => {
        if (currentStep < inputString.length - 1) {
          handleStepForward();
        } else {
          setIsPlaying(false);
        }
      }, playSpeed);
    } else {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentStep, activeStates, inputString, playSpeed, epsilonMode]);

  const handlePlayToggle = () => {
    if (inputString.length === 0) return;
    
    // If we've completed a simulation, reset of string automatically before play
    if (currentStep >= inputString.length - 1) {
      handleReset();
      // Wait a slight cycle to allow clean start
      setTimeout(() => setIsPlaying(true), 100);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const simulationFinished = currentStep === inputString.length - 1 && inputString.length > 0;
  const isAccepted = simulationFinished && activeStates.includes("q2");

  // Format active timelines to show on console
  const hasAcceptingTimeline = activeTimelines.some(
    (t) => t.status === "active" && t.path[t.path.length - 1] === "q2"
  );

  return (
    <div className="min-h-screen bg-cyber-bg text-slate-100 relative pb-16">
      {/* Background elements */}
      <div className="absolute inset-0 cyber-grid opacity-35 pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyber-blue/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] bg-cyber-pink/5 rounded-full blur-3xl pointer-events-none" />

      {/* Cyber Header bar */}
      <header className="border-b border-gray-800 bg-cyber-card/90 backdrop-blur pb-4 pt-5 px-6 sticky top-0 z-40 shadow-lg top-glow">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-pink-500/15 text-cyber-pink border border-cyber-pink animate-pulse">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black font-display tracking-widest text-shadow-md text-white flex items-center gap-2">
                EL <span className="text-cyber-blue">MULTIVERSO</span> DEL{" "}
                <span className="text-cyber-pink">AFND</span>
              </h1>
              <p className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">
                Autómatas Finitos No Deterministas • Teoría del Cómputo
              </p>
            </div>
          </div>

          {/* Quick compiler metadata */}
          <div className="flex items-center gap-4 text-xs font-mono text-gray-500">
            <div className="bg-cyber-bg/80 border border-gray-800 rounded px-3 py-1.5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyber-blue relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyber-blue opacity-75"></span>
              </span>
              <span>UTC: <strong className="text-cyber-blue">2026-05-19 20:58</strong></span>
            </div>
            <div className="bg-cyber-bg/80 border border-gray-800 rounded px-3 py-1.5">
              <span>ALUMNO: <strong className="text-cyber-pink">COMPILER MASTER</strong></span>
            </div>
          </div>
        </div>
      </header>

      {/* Main container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        
        {/* Top interactive educational brief */}
        <div className="bg-gradient-to-r from-cyber-blue/10 to-cyber-pink/10 border border-cyber-blue/20 p-4 rounded-xl flex items-start gap-3">
          <Info className="w-5 h-5 text-cyber-blue shrink-0 mt-0.5" />
          <div className="text-xs space-y-1 font-sans text-gray-300">
            <p>
              <strong>Objetivo de Aprendizaje:</strong> Este autómata reconoce el lenguaje de cadenas binarias que{" "}
              <strong className="text-cyber-green">terminan en "01"</strong>. El estado de aceptación es{" "}
              <strong className="bg-[#131520] border border-cyber-pink inline-block px-1 rounded font-mono text-[10px]">q2</strong>.
            </p>
            <p>
              En el AFND, cuando se lee un <code className="text-cyber-pink font-semibold font-mono">0</code> desde{" "}
              <code className="text-cyber-blue">q0</code>, el autómata entra en <strong>dos universos paralelos simultáneos</strong> (se mantiene en q0 y salta a q1). 
              Esta superposición colapsa con el tiempo, dejando que solo las líneas del multiverso exitosas alcancen la aceptación. ¡Pruébalo abajo!
            </p>
          </div>
        </div>

        {/* SECTION 1: INPUT PANEL & SIMULATOR CONTROLS */}
        <section id="input-panel" className="cyber-panel rounded-xl p-5 shadow-2xl relative">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6">
            
            {/* Input fields */}
            <div className="flex-1 space-y-2">
              <label className="text-[10px] text-cyber-blue uppercase font-mono tracking-widest font-semibold flex items-center gap-1">
                <Terminal className="w-3.5 h-3.5" /> Cadena de Símbolos Binarios de Entrada (Σ = 0, 1)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={inputString}
                  onChange={(e) => handleStringChange(e.target.value)}
                  placeholder="Introduce ceros y unos..."
                  className="w-full bg-cyber-bg border border-gray-800 focus:border-cyber-blue hover:border-gray-700 text-white rounded-lg px-4 py-3 text-lg font-mono tracking-widest leading-none outline-none focus:ring-1 focus:ring-cyber-blue/30 transition duration-150"
                />
                
                {/* Instant string status */}
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                  {errorMessage ? (
                    <div className="p-1 px-2 rounded bg-cyber-red/10 text-cyber-red border border-cyber-red/20 text-xs flex items-center gap-1 font-mono">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{errorMessage}</span>
                    </div>
                  ) : (
                    <div className="text-[10px] text-gray-500 font-mono uppercase bg-cyber-card/60 px-2 py-1 rounded">
                      Longitud: <span className="text-cyber-blue font-bold">{inputString.length}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Prefills */}
              <div className="flex items-center gap-2 pt-1 font-mono text-[10px]">
                <span className="text-gray-500 uppercase">Cadenas de Ejemplo:</span>
                <button
                  onClick={() => handleStringChange("01")}
                  className="px-2 py-0.5 rounded border border-gray-800 hover:border-cyber-blue bg-cyber-bg text-gray-400 hover:text-cyber-blue transition duration-100"
                >
                  "01" (Min)
                </button>
                <button
                  onClick={() => handleStringChange("0101")}
                  className="px-2 py-0.5 rounded border border-gray-800 hover:border-cyber-blue bg-cyber-bg text-gray-400 hover:text-cyber-blue transition duration-100"
                >
                  "0101"
                </button>
                <button
                  onClick={() => handleStringChange("0000101")}
                  className="px-2 py-0.5 rounded border border-gray-800 hover:border-cyber-blue bg-cyber-bg text-gray-400 hover:text-cyber-blue transition duration-100"
                >
                  "0000101"
                </button>
                <button
                  onClick={() => handleStringChange("111100")}
                  className="px-2 py-0.5 rounded bg-cyber-red/10 border border-cyber-red/20 text-cyber-red hover:bg-cyber-red/20 transition duration-100"
                >
                  "111100" (Rechazo)
                </button>
              </div>
            </div>

            {/* Mode switch (Epsilon Mode) */}
            <div className="bg-cyber-bg/60 border border-gray-800 rounded-lg p-3 flex flex-col justify-center space-y-2">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-white uppercase font-display block h-4">
                    Transiciones Épsilon (ε-AFND)
                  </span>
                  <span className="text-[9px] text-gray-500 leading-none block">
                    Activa un túnel cuántico directo q2 --ε--&gt; q0.
                  </span>
                </div>
                <button
                  onClick={() => {
                    setEpsilonMode(!epsilonMode);
                    handleReset();
                  }}
                  className={`px-3 py-1.5 rounded uppercase font-display text-[10px] font-bold border transition duration-150 ${
                    epsilonMode
                      ? "bg-cyber-yellow/10 text-cyber-yellow border-cyber-yellow/30 glow-yellow"
                      : "bg-cyber-bg text-gray-500 border-gray-800 hover:border-gray-700"
                  }`}
                >
                  {epsilonMode ? "ε-NFA ON" : "ε-NFA OFF"}
                </button>
              </div>
            </div>

            {/* Buttons control */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Play symbol */}
              <button
                onClick={handlePlayToggle}
                disabled={inputString.length === 0}
                className={`px-4 py-2.5 rounded-lg font-display text-xs uppercase tracking-widest font-bold flex items-center gap-2 border transition duration-150 ${
                  isPlaying
                    ? "bg-cyber-pink/20 text-cyber-pink border-cyber-pink/40 hover:bg-cyber-pink/30 cursor-pointer"
                    : "bg-cyber-green/20 text-cyber-green border-cyber-green/40 hover:bg-cyber-green/30 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 fill-cyber-pink" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-cyber-green" />
                    <span>Simular</span>
                  </>
                )}
              </button>

              {/* Step by Step */}
              <button
                onClick={handleStepForward}
                disabled={isPlaying || currentStep >= inputString.length - 1}
                className="px-4 py-2.5 rounded-lg bg-cyber-blue/15 border border-cyber-blue/40 text-cyber-blue hover:bg-cyber-blue/30 font-display text-xs uppercase tracking-widest font-bold flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition duration-150"
              >
                <ChevronRight className="w-4 h-4" />
                <span>Paso a Paso</span>
              </button>

              {/* Reset */}
              <button
                onClick={handleReset}
                className="px-4 py-2.5 rounded-lg bg-cyber-bg border border-gray-800 text-gray-400 hover:border-gray-600 hover:text-white font-display text-xs uppercase tracking-widest font-bold flex items-center gap-2 cursor-pointer transition duration-150"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reiniciar</span>
              </button>

              {/* Convert to DFA */}
              <button
                onClick={() => setShowDfaSection(!showDfaSection)}
                className={`px-4 py-2.5 rounded-lg font-display text-xs uppercase tracking-widest font-bold flex items-center gap-2 border transition duration-150 ${
                  showDfaSection
                    ? "bg-cyber-pink/15 text-cyber-pink border-cyber-pink/30 hover:bg-cyber-pink/25 cursor-pointer"
                    : "bg-cyber-bg text-gray-400 border-gray-800 hover:border-gray-600 hover:text-white cursor-pointer"
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>DFA Panel {showDfaSection ? "Ocultar" : "Mostrar"}</span>
              </button>
            </div>
          </div>

          {/* PLAYBACK PROGRESSION FLOW BAR */}
          {inputString.length > 0 && (
            <div className="mt-5 border-t border-gray-900 pt-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-gray-500 uppercase">Cinta de Entrada:</span>
                <span className="text-gray-200 bg-cyber-bg px-2 py-0.5 rounded border border-gray-950 font-bold tracking-widest">
                  {inputString.split("").map((c, i) => (
                    <span
                      key={i}
                      className={`px-1 rounded ${
                        i === currentStep
                          ? "bg-cyber-pink text-white glow-pink font-extrabold"
                          : i < currentStep
                          ? "text-gray-600 line-through"
                          : "text-gray-200"
                      }`}
                    >
                      {c}
                    </span>
                  ))}
                  {currentStep === -1 && <span className="text-cyber-blue font-light animate-pulse ml-1 text-[10px]">▼ (Preparado)</span>}
                </span>
              </div>

              {/* Speed Slider */}
              <div className="flex items-center gap-2">
                <span className="text-gray-500 uppercase">Velocidad:</span>
                <input
                  type="range"
                  min="500"
                  max="3000"
                  step="250"
                  value={3500 - playSpeed} // inverted for natural slider feel (higher means faster)
                  onChange={(e) => setPlaySpeed(3500 - Number(e.target.value))}
                  className="w-24 accent-cyber-blue"
                />
                <span className="text-cyber-blue">{(playSpeed / 1000).toFixed(1)}s</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-gray-500 uppercase">Estados Activos:</span>
                <span className="text-cyber-green font-bold bg-[#131520] border border-cyber-green/20 px-2 py-0.5 rounded">
                  {"{"} {activeStates.length > 0 ? activeStates.join(", ") : "VACÍO" } {"}"}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 2: GRAPH BENTO GRID AND ORACLE PANELS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          
          {/* LEFT BENTO BLOCK: THE NFA & STATE MACHINES GRAPH */}
          <div className="space-y-6 flex flex-col">
            <div className="flex-1">
              <NfaVisualizer 
                activeStates={activeStates} 
                epsilonMode={epsilonMode} 
                lastSymbol={currentStep >= 0 ? inputString[currentStep] : null}
                animatingEdges={animatingEdges}
              />
            </div>

            {showDfaSection && (
              <div className="flex-1">
                <DfaVisualizer 
                  activeStates={activeStates} 
                  lastSymbol={currentStep >= 0 ? inputString[currentStep] : null} 
                />
              </div>
            )}
          </div>

          {/* RIGHT BENTO BLOCK: EDUCATIONAL ORACLE, MULTIVERSE LOG AND ACADEMIC DASHBOARD */}
          <div className="space-y-6 flex flex-col">
            
            {/* EDUCATIONAL ORACLE COMPONENT */}
            <div className="flex-1">
              <EducationalPanel 
                inputString={inputString}
                steps={steps}
                currentStep={currentStep}
                activeStates={activeStates}
                epsilonMode={epsilonMode}
                simulationFinished={simulationFinished}
                isAccepted={isAccepted}
                triggerAIRequest={aiTrigger}
              />
            </div>

            {/* NEW HIGH-PERFORMANCE INTEGRATED EDUCATIONAL DASHBOARD (Modo Estudiante, Modo Profesor & Analytics) */}
            <div>
              <EducationalDashboard
                currentInputString={inputString}
                activeStates={activeStates}
                epsilonMode={epsilonMode}
                simulationFinished={simulationFinished}
                isAccepted={isAccepted}
                onSelectString={(str) => {
                  setInputString(str);
                  // Trigger input handler reset
                  setActiveStates(["q0"]);
                  setCurrentStep(-1);
                  setSteps([]);
                  setAnimatingEdges([]);
                  setActiveTimelines([
                    { id: "t-init", name: "Cronograma Alfa", path: ["q0"], status: "active" }
                  ]);
                  setIsPlaying(false);
                }}
                onSetEpsilonMode={(mode) => {
                  setEpsilonMode(mode);
                  handleReset();
                }}
                onTriggerReset={handleReset}
                onTriggerSimulation={handlePlayToggle}
              />
            </div>

            {/* THE MULTIVERSE CONSOLE: UNIQUE PARALLEL BRANCHES TRACKER */}
            <div className="cyber-panel rounded-xl p-5 shadow-2xl relative overflow-hidden flex flex-col">
              <div className="flex items-center justify-between border-b border-cyber-blue/20 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-cyber-blue" />
                  <h2 className="text-lg font-bold font-display text-white tracking-wide uppercase">
                    Consola del Multiverso (Dimensiones)
                  </h2>
                </div>
                {simulationFinished ? (
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-widest overflow-hidden uppercase flex items-center gap-1 ${
                      isAccepted
                        ? "bg-cyber-green/10 text-cyber-green border border-cyber-green/35 animate-pulse"
                        : "bg-cyber-red/10 text-cyber-red border border-cyber-red/35"
                    }`}
                  >
                    {isAccepted ? "CADENA ACEPTADA ✅" : "CADENA RECHAZADA ❌"}
                  </span>
                ) : (
                  <span className="text-[10px] text-gray-500 font-mono">
                    Hilos de Ejecución: {activeTimelines.filter((t) => t.status === "active").length} activos
                  </span>
                )}
              </div>

              {/* Terminal Logs for branches */}
              <div className="bg-cyber-bg/90 rounded border border-gray-800 p-4 font-mono text-xs space-y-2 h-[220px] overflow-y-auto relative scrollbar">
                {/* Floating grid glow */}
                <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none" />
                
                {/* Initial message when no steps completed */}
                {currentStep === -1 && (
                  <div className="text-gray-500 flex flex-col items-center justify-center h-full text-center py-6 space-y-2">
                    <Flame className="w-8 h-8 text-cyber-blue/40 scrollbar" />
                    <p className="max-w-xs text-[11px]">
                      Sistemas en espera. Sintoniza la cadena de entrada binaria y haz click en **Paso a Paso** o **Simular** para bifurcar el continuo espacio-temporal de estados.
                    </p>
                  </div>
                )}

                {/* Listing of timelines */}
                {currentStep >= -1 && activeTimelines.map((timeline) => {
                  const endState = timeline.path[timeline.path.length - 1];
                  const hasReachedAcceptance = timeline.path.includes("q2");
                  const isDead = timeline.status === "dead";
                  
                  return (
                    <div 
                      key={timeline.id} 
                      className={`p-2.5 rounded border border-gray-950 transition duration-150 flex items-center justify-between gap-3 ${
                        isDead 
                          ? "bg-cyber-red/5 border-cyber-red/15 text-cyber-red/80" 
                          : endState === "q2"
                          ? "bg-cyber-green/5 border-cyber-green/20 text-cyber-green font-semibold"
                          : "bg-[#131520]/75 border-gray-800 text-gray-300"
                      }`}
                    >
                      <div className="space-y-1">
                        {/* Dimension Name */}
                        <div className="flex items-center gap-1.5">
                          <span 
                            className={`w-1.5 h-1.5 rounded-full ${
                              isDead ? "bg-cyber-red" : endState === "q2" ? "bg-cyber-green" : "bg-cyber-blue"
                            }`} 
                          />
                          <span className="text-[10px] uppercase font-bold tracking-wider">{timeline.name}</span>
                        </div>
                        
                        {/* Visited path trace */}
                        <div className="text-[11px] text-gray-400 leading-none">
                          Trayectoria:{" "}
                          <span className="font-bold text-gray-200">
                            {timeline.path.map((s, idx) => (
                              <React.Fragment key={idx}>
                                {idx > 0 && <span className="text-gray-600 font-normal"> → </span>}
                                <span className={s === "q2" ? "text-cyber-green" : ""}>{s}</span>
                              </React.Fragment>
                            ))}
                          </span>
                        </div>
                      </div>

                      {/* Transition label and badge stamp */}
                      <div className="text-right flex flex-col items-end shrink-0">
                        <span className="text-[9px] text-gray-500 lowercase">{timeline.lastLabel || "inicio"}</span>
                        {isDead ? (
                          <span className="text-[9px] text-cyber-red uppercase tracking-wider font-semibold glow-red">
                            Colapso [Red]
                          </span>
                        ) : endState === "q2" ? (
                          <span className="text-[9px] text-cyber-green uppercase tracking-wider font-bold animate-pulse">
                            ¡ÉXITO q2!
                          </span>
                        ) : (
                          <span className="text-[9px] text-cyber-blue uppercase tracking-wider font-medium">
                            En espera...
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Interactive trigger button */}
              {currentStep >= 0 && (
                <button
                  onClick={() => setAiTrigger((prev) => prev + 1)}
                  className="mt-3 w-full py-2 bg-cyber-pink/15 hover:bg-cyber-pink/25 border border-cyber-pink/35 text-cyber-pink rounded-lg font-display text-[10px] uppercase tracking-wider font-bold transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyber-pink" />
                  <span>Pedir interpretación del Multiverso actual a la IA</span>
                </button>
              )}
            </div>

          </div>
        </div>

        {/* SECTION 3: DFA EQUIVALENT TABLE & UNDERLYING MATHEMATICS */}
        {showDfaSection && (
          <section id="dfa-table-section">
            <SubsetTable epsilonMode={epsilonMode} activeStates={activeStates} />
          </section>
        )}

      </main>

      {/* Futuristic footer credits */}
      <footer className="mt-16 text-center text-xs font-mono text-gray-600 border-t border-gray-950 pt-6">
        <p>© {new Date().getFullYear()} El Multiverso del AFND • Computabilidad y Teoría de Autómatas</p>
        <p className="text-[10px] text-gray-700 uppercase tracking-widest mt-1">
          Nodos calculados mediante Cytoscape.js • Diseñado con Rigor Científico y Estética Cyberpunk.
        </p>
      </footer>
    </div>
  );
}

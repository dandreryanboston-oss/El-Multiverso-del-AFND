import React, { useState, useEffect } from "react";
import { 
  GraduationCap, 
  UserCheck, 
  HelpCircle, 
  RefreshCw, 
  Tv, 
  FileText, 
  AlertCircle, 
  Trophy, 
  Play, 
  Lightbulb, 
  ShieldCheck, 
  BarChart2, 
  Activity, 
  Clock, 
  PlusCircle, 
  Dices,
  CheckCircle2,
  XCircle,
  HelpCircle as QuestionIcon
} from "lucide-react";
import { Exercise, TutorialStep, SessionAnalytics } from "../types";

interface EducationalDashboardProps {
  currentInputString: string;
  activeStates: string[];
  epsilonMode: boolean;
  simulationFinished: boolean;
  isAccepted: boolean;
  onSelectString: (str: string) => void;
  onSetEpsilonMode: (mode: boolean) => void;
  onTriggerReset: () => void;
  onTriggerSimulation: () => void;
}

export default function EducationalDashboard({
  currentInputString,
  activeStates,
  epsilonMode,
  simulationFinished,
  isAccepted,
  onSelectString,
  onSetEpsilonMode,
  onTriggerReset,
  onTriggerSimulation,
}: EducationalDashboardProps) {
  // Tabs: "student" | "teacher" | "analytics"
  const [activeTab, setActiveTab] = useState<"student" | "teacher" | "analytics">("student");
  
  // State for student score & metrics local tracker
  const [analytics, setAnalytics] = useState<SessionAnalytics>({
    errorCount: 0,
    visitedStatesSet: ["q0"],
    totalTimeSeconds: 0,
    solvedExercisesCount: 0,
    correctAnswersCount: 0,
    grade: 100,
  });

  // Keep track of visited states live
  useEffect(() => {
    activeStates.forEach((state) => {
      setAnalytics((prev) => {
        if (!prev.visitedStatesSet.includes(state)) {
          const updated = [...prev.visitedStatesSet, state];
          return {
            ...prev,
            visitedStatesSet: updated,
            // Visited all states? High standard grades!
            grade: Math.min(100, Math.max(10, prev.grade + (updated.length === 3 ? 10 : 0)))
          };
        }
        return prev;
      });
    });
  }, [activeStates]);

  // Session clock tracker
  useEffect(() => {
    const interval = setInterval(() => {
      setAnalytics((prev) => ({
        ...prev,
        totalTimeSeconds: prev.totalTimeSeconds + 1,
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Guided Tutorial Steps
  const tutorialSteps: TutorialStep[] = [
    {
      id: 1,
      title: "Paso 1: El Origen Cuántico (q0)",
      description: "Explora la base de todo. q0 es el estado inicial. Intenta correr cadenas con solo '1111'. Como verás, el autómata no avanza a q1 o q2 porque '1111' solo repite en q0.",
      demoString: "1111",
      highlightedNode: "q0",
      conditionDescription: "Cualquier cadena que consista solo de 1s permanecerá atada en q0.",
    },
    {
      id: 2,
      title: "Paso 2: La Fisión de Universos (Bifurcación)",
      description: "¡Aquí ocurre la magia no-determinista! Introduce una cadena que empiece o contenga un '0' leído (por ejemplo '0'). Verás que q0 genera dos clones: uno se queda en q0 y el otro avanza a q1.",
      demoString: "0",
      highlightedNode: "q1",
      conditionDescription: "Leer '0' desde q0 causa una disrupción y divide el multiverso.",
    },
    {
      id: 3,
      title: "Paso 3: El Colapso Exitoso (Llegada a q2)",
      description: "Para entrar en el estado de aceptación 'q2', necesitamos leer un '1' después del '0'. Simula la cadena exacta '01'. Verás que la rama en q1 transiciona con éxito a q2 y se ilumina de verde de forma aceptada.",
      demoString: "01",
      highlightedNode: "q2",
      conditionDescription: "Toda cadena terminando en '01' colapsa exitosamente.",
    },
  ];

  const [currentTutorialIdx, setCurrentTutorialIdx] = useState<number>(0);

  // Auto/Default Teacher exercises pool
  const [exercises, setExercises] = useState<Exercise[]>([
    {
      id: "ex1",
      title: "Análisis del Prefijo Cero",
      description: "Determina si la cadena '001' es aceptada por el AFND.",
      targetString: "001",
      expectedResult: "accept",
      difficulty: "Básico",
      hint: "Aunque el primer '0' divide el universo, el segundo '0' y el '1' final guían a q2.",
    },
    {
      id: "ex2",
      title: "El Vacío Infinito",
      description: "Evalúa la cadena vacía o '111110'. ¿Logra llegar al final?",
      targetString: "111110",
      expectedResult: "reject",
      difficulty: "Medio",
      hint: "Termina en '0'. Para aceptar, obligatoriamente el último símbolo del universo activo debe ser '1'.",
    },
    {
      id: "ex3",
      title: "Ciclo Infinito de Épsilon",
      description: "Activa el modo ε-AFND y evalúa '0101'. ¿La transición épsilon reconecta el ciclo cuántico?",
      targetString: "0101",
      expectedResult: "accept",
      difficulty: "Avanzado",
      hint: "Con ε-NFA activo, llegar a q2 te teletransporta gratis de vuelta a q0, permitiendo reiniciar el ciclo.",
    },
  ]);

  // User created homework states
  const [newTitle, setNewTitle] = useState<string>("");
  const [newDesc, setNewDesc] = useState<string>("");
  const [newTarget, setNewTarget] = useState<string>("");
  const [newExpected, setNewExpected] = useState<"accept" | "reject">("accept");
  const [newDifficulty, setNewDifficulty] = useState<"Básico" | "Medio" | "Avanzado">("Medio");

  // Selection exercise state
  const [selectedExId, setSelectedExId] = useState<string>("ex1");
  const [evaluationFeedback, setEvaluationFeedback] = useState<{
    status: "correct" | "incorrect" | null;
    message: string;
  }>({ status: null, message: "" });

  // Generate random strings
  const handleGenerateRandomString = (valid: boolean) => {
    onTriggerReset();
    let result = "";
    if (valid) {
      // Must end in "01"
      const length = Math.floor(Math.random() * 4) + 1; // 1-4 random characters before 01
      for (let i = 0; i < length; i++) {
        result += Math.random() > 0.5 ? "1" : "0";
      }
      result += "01";
    } else {
      // Must NOT end in "01"
      const length = Math.floor(Math.random() * 5) + 2; 
      for (let i = 0; i < length; i++) {
        result += Math.random() > 0.5 ? "1" : "0";
      }
      if (result.endsWith("01")) {
        result += "0"; // append 0 to break acceptance
      }
    }
    onSelectString(result);
    setEvaluationFeedback({ status: null, message: "" });
  };

  // Evaluate candidate text string
  const handleEvaluateExercise = (exercise: Exercise, studentGuess: "accept" | "reject") => {
    // Correct logic definition for our NFA
    const doesEndWith01 = exercise.targetString.endsWith("01");
    const isEpsilonEffect = epsilonMode; // if epsilon is active on 0101, it ends in q2/q0

    let isActuallyAccepted = doesEndWith01;
    // Special handling for epsilon logic tests specifically
    if (exercise.targetString === "0101" && epsilonMode) {
      isActuallyAccepted = true; 
    }

    const isCorrect = studentGuess === (isActuallyAccepted ? "accept" : "reject");

    if (isCorrect) {
      setEvaluationFeedback({
        status: "correct",
        message: `¡ALERTA ORÁCULO: CORRECTO! Has analizado la cadena de forma determinista. Efectivamente, la simulación resulta en ${isActuallyAccepted ? "ACEPTACIÓN" : "RECHAZO"}. +20 Puntos al sistema de calificaciones.`,
      });
      setAnalytics((prev) => ({
        ...prev,
        solvedExercisesCount: prev.solvedExercisesCount + 1,
        correctAnswersCount: prev.correctAnswersCount + 1,
        grade: Math.min(100, prev.grade + 5),
      }));
    } else {
      setEvaluationFeedback({
        status: "incorrect",
        message: `¡ALERTA COMPILADOR: INCORRECTO! Has interpretado erróneamente el destino multiversal de la cadena. Activa el generador y simula paso a paso para ver la trayectoria real.`,
      });
      setAnalytics((prev) => ({
        ...prev,
        errorCount: prev.errorCount + 1,
        grade: Math.max(10, prev.grade - 10),
      }));
    }
  };

  // Handle adding custom exercise created by Professor Mode
  const handleCreateCustomExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTarget.trim() || !newTitle.trim()) {
      alert("Por favor, rellena los campos de la cadena binaria y título del ejercicio.");
      return;
    }
    // ensure binary
    const cleanTar = newTarget.replace(/[^01]/g, "");
    if (!cleanTar) return;

    const custom: Exercise = {
      id: `ex-custom-${Date.now()}`,
      title: newTitle,
      description: newDesc || "Creado por el Profesor de Teoría del Autómatas.",
      targetString: cleanTar,
      expectedResult: cleanTar.endsWith("01") ? "accept" : "reject",
      difficulty: newDifficulty,
      hint: `Pista del Profesor: Observa detenidamente si los últimos dos caracteres coinciden con el patrón '01'.`,
    };

    setExercises((prev) => [custom, ...prev]);
    setSelectedExId(custom.id);
    onSelectString(cleanTar);
    
    // reset form
    setNewTitle("");
    setNewDesc("");
    setNewTarget("");
    
    // update analytics
    setAnalytics((prev) => ({
      ...prev,
      // creating exercises increments grade
      grade: Math.min(100, prev.grade + 2)
    }));
  };

  // Automated hint system based on current input text
  const getDynamicHint = (val: string): { type: "info" | "warn" | "success" | "critical"; msg: string } => {
    if (!val) {
      return { type: "info", msg: "Introduce una cadena binaria para generar pistas teóricas." };
    }
    if (val.endsWith("01")) {
      return {
        type: "success",
        msg: "Análisis Estudiante: La cadena termina en '01'. ¡Aceptación asegurada! Al simularla, mantendrás por lo menos un universo en q2.",
      };
    }
    if (val.length >= 1 && val[val.length - 1] === "0") {
      return {
        type: "warn",
        msg: "Sugerencia del Oráculo: Termina en '0'. Esto activará q1 (esperando un '1' final). Pero colapsará ahí porque no hay más entrada.",
      };
    }
    return {
      type: "critical",
      msg: "Uso de Pista: La cadena no termina en '01'. Todos los universos de este AFND colapsarán y terminarán apagados en estado de RECHAZO.",
    };
  };

  const dynamicHint = getDynamicHint(currentInputString);

  return (
    <div className="cyber-panel rounded-xl p-5 shadow-2xl flex flex-col h-full min-h-[480px]">
      
      {/* Tab select bar */}
      <div className="flex border-b border-gray-900 pb-3 mb-4 gap-2">
        <button
          onClick={() => setActiveTab("student")}
          className={`flex-1 py-2 text-xs uppercase font-display tracking-widest font-bold rounded-lg border transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "student"
              ? "bg-cyber-blue/15 text-cyber-blue border-cyber-blue/30 glow-blue"
              : "bg-cyber-bg/50 text-gray-500 border-gray-800 hover:border-gray-700 hover:text-gray-300"
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Modo Estudiante</span>
        </button>

        <button
          onClick={() => setActiveTab("teacher")}
          className={`flex-1 py-2 text-xs uppercase font-display tracking-widest font-bold rounded-lg border transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "teacher"
              ? "bg-cyber-green/15 text-cyber-green border-cyber-green/30 glow-green"
              : "bg-cyber-bg/50 text-gray-500 border-gray-800 hover:border-gray-700 hover:text-gray-300"
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Modo Profesor</span>
        </button>

        <button
          onClick={() => setActiveTab("analytics")}
          className={`flex-1 py-2 text-xs uppercase font-display tracking-widest font-bold rounded-lg border transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "analytics"
              ? "bg-cyber-pink/15 text-cyber-pink border-cyber-pink/30 glow-pink"
              : "bg-cyber-bg/50 text-gray-500 border-gray-800 hover:border-gray-700 hover:text-gray-300"
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>Métricas AFND</span>
        </button>
      </div>

      {/* TAB SCREEN CONTENT CONTAINER */}
      <div className="flex-1 overflow-y-auto max-h-[420px] pr-1 space-y-4">
        
        {/* STUDENT MODE TAB */}
        {activeTab === "student" && (
          <div className="space-y-4">
            
            {/* Tutorial Select Card list */}
            <div className="space-y-2">
              <h3 className="text-xs uppercase font-display text-cyber-blue tracking-wider flex items-center gap-1.5">
                <Tv className="w-3.5 h-3.5 text-cyber-blue" />
                Demos Tutoriales Guiadas
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {tutorialSteps.map((step, idx) => {
                  const isCurrent = currentTutorialIdx === idx;
                  return (
                    <button
                      key={step.id}
                      onClick={() => {
                        setCurrentTutorialIdx(idx);
                        onSelectString(step.demoString);
                        setEvaluationFeedback({ status: null, message: "" });
                      }}
                      className={`p-2.5 rounded-lg text-left border transition duration-150 block w-full cursor-pointer ${
                        isCurrent
                          ? "bg-cyber-blue/10 border-cyber-blue/35 text-white"
                          : "bg-cyber-bg/40 border-gray-900 text-gray-400 hover:border-gray-850"
                      }`}
                    >
                      <p className="text-[10px] font-bold uppercase text-cyber-blue leading-none mb-1">
                        Paso {step.id}
                      </p>
                      <h4 className="text-xs font-semibold font-display tracking-tight text-white line-clamp-1">
                        {step.title.split(":")[1] || step.title}
                      </h4>
                      <p className="text-[9px] text-gray-400 mt-1">
                        Cargar demo: <strong className="text-cyber-green">"{step.demoString}"</strong>
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Currently selected tutorial description box */}
            <div className="p-3.5 rounded-lg bg-cyber-bg/85 border border-cyan-950 text-xs font-mono relative">
              <div className="absolute top-2 right-2 text-[8px] bg-cyber-blue/10 px-1 border border-cyber-blue/30 rounded text-cyber-blue">
                INFORMACIÓN GUÍA
              </div>
              <h4 className="text-sm font-bold text-white uppercase font-display mb-2">
                {tutorialSteps[currentTutorialIdx].title}
              </h4>
              <p className="text-gray-300 leading-relaxed mb-3">
                {tutorialSteps[currentTutorialIdx].description}
              </p>
              <div className="p-2 border-l-2 border-cyber-blue/70 bg-black/30 rounded text-[11px] text-gray-400">
                <span className="text-cyber-blue font-bold uppercase block text-[9px] mb-0.5">Condición de simulación</span>
                {tutorialSteps[currentTutorialIdx].conditionDescription}
              </div>
            </div>

            {/* Hint System Widget (Dynamic Analysis) */}
            <div className="p-3.5 rounded-lg bg-black/40 border border-gray-900 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white font-display flex items-center gap-1">
                <Lightbulb className="w-4 h-4 text-cyber-yellow" />
                Sistema de Pistas (Hints de Entrada)
              </h4>
              <div className={`p-2 rounded text-xs font-mono leading-relaxed transition duration-150 ${
                dynamicHint.type === "success"
                  ? "bg-cyber-green/5 border border-cyber-green/20 text-cyber-green"
                  : dynamicHint.type === "warn"
                  ? "bg-cyber-yellow/5 border border-cyber-yellow/20 text-cyber-yellow"
                  : dynamicHint.type === "critical"
                  ? "bg-cyber-red/5 border border-cyber-red/20 text-cyber-red"
                  : "bg-cyber-bg border border-gray-800 text-gray-400"
              }`}>
                {dynamicHint.msg}
              </div>
              {currentInputString && (
                <p className="text-[10px] text-gray-500 italic">
                  * El sistema analiza recursivamente la cadena en tiempo real para predecir si pasará o no por el multiverso.
                </p>
              )}
            </div>

          </div>
        )}

        {/* TEACHER MODE TAB */}
        {activeTab === "teacher" && (
          <div className="space-y-4">
            
            {/* Automatic exercise selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs uppercase font-display text-cyber-green tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-cyber-green" />
                  Ejercicios del Curso AFND
                </h3>
                <span className="text-[9px] text-cyber-green uppercase font-mono px-1.5 py-0.2 bg-cyber-green/10 rounded">
                  EVALUACIÓN AUTOMÁTICA
                </span>
              </div>

              <div className="space-y-2">
                {exercises.map((ex) => {
                  const isSelected = selectedExId === ex.id;
                  return (
                    <div
                      key={ex.id}
                      onClick={() => {
                        setSelectedExId(ex.id);
                        onSelectString(ex.targetString);
                        setEvaluationFeedback({ status: null, message: "" });
                      }}
                      className={`p-3 rounded-lg border transition duration-150 cursor-pointer ${
                        isSelected
                          ? "bg-cyber-green/10 border-cyber-green/35 text-white"
                          : "bg-cyber-bg/40 border-gray-900 text-gray-400 hover:border-gray-850"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <h4 className="text-xs font-bold font-display text-white">{ex.title}</h4>
                        <span className={`text-[9px] font-mono font-bold px-1 rounded uppercase ${
                          ex.difficulty === "Básico"
                            ? "bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/20"
                            : ex.difficulty === "Medio"
                            ? "bg-cyber-yellow/10 text-cyber-yellow border border-cyber-yellow/20"
                            : "bg-cyber-pink/10 text-cyber-pink border border-cyber-pink/20"
                        }`}>
                          {ex.difficulty}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-300 font-mono mb-2">{ex.description}</p>
                      
                      <div className="flex items-center justify-between gap-4 pt-1.5 border-t border-gray-950 font-mono text-[10px]">
                        <div>
                          Cadena Objetivo: <strong className="text-cyber-green">"{ex.targetString}"</strong>
                        </div>
                        {isSelected && (
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500">¿Será Aceptada?</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEvaluateExercise(ex, "accept");
                              }}
                              className="px-1.5 py-0.5 rounded bg-cyber-green/20 text-cyber-green border border-cyber-green/40 hover:bg-cyber-green/30"
                            >
                              SÍ
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEvaluateExercise(ex, "reject");
                              }}
                              className="px-1.5 py-0.5 rounded bg-cyber-red/20 text-cyber-red border border-cyber-red/40 hover:bg-cyber-red/30"
                            >
                              NO
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Answer feedback message */}
            {evaluationFeedback.status && (
              <div className={`p-3 rounded-lg border text-xs font-mono leading-relaxed ${
                evaluationFeedback.status === "correct"
                  ? "bg-cyber-green/10 border-cyber-green/30 text-cyber-green"
                  : "bg-cyber-red/10 border-cyber-red/30 text-cyber-red"
              }`}>
                {evaluationFeedback.message}
              </div>
            )}

            {/* Generate random strings block */}
            <div className="p-3 rounded-lg bg-black/40 border border-gray-900">
              <h4 className="text-xs font-bold uppercase font-display text-white mb-2 flex items-center gap-1">
                <Dices className="w-4 h-4 text-cyber-green" /> Generador de Cadenas Aleatorias
              </h4>
              <p className="text-[11px] text-gray-300 font-mono mb-3 leading-relaxed">
                Prueba el motor de compilación generando secuencias binarias de forma automatizada:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleGenerateRandomString(true)}
                  className="py-1.5 rounded bg-cyber-green/15 text-cyber-green border border-cyber-green/20 hover:bg-cyber-green/25 font-display text-[10px] uppercase font-bold cursor-pointer transition duration-150"
                >
                  Cadena Válida (Aceptará)
                </button>
                <button
                  onClick={() => handleGenerateRandomString(false)}
                  className="py-1.5 rounded bg-cyber-red/15 text-cyber-red border border-cyber-red/20 hover:bg-cyber-red/25 font-display text-[10px] uppercase font-bold cursor-pointer transition duration-150"
                >
                  Cadena Inválida (Rechazará)
                </button>
              </div>
            </div>

            {/* Create Custom Exercice Homework (Profesor editor form) */}
            <form onSubmit={handleCreateCustomExercise} className="p-4 rounded-lg bg-[#070c14] border border-gray-800 space-y-3">
              <h4 className="text-xs font-bold uppercase font-display text-cyber-green flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4" /> Crear Ejercicio Personalizado (Profesor)
              </h4>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] text-gray-500 uppercase block font-mono mb-1">Título</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ej. Mi Prueba AFND"
                    className="w-full bg-cyber-bg border border-gray-800 focus:border-cyber-green text-xs rounded px-2 py-1 text-white outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-gray-500 uppercase block font-mono mb-1">Cadena Binaria</label>
                  <input
                    type="text"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value.replace(/[^01]/g, ""))}
                    placeholder="Ej. '0101'"
                    className="w-full bg-cyber-bg border border-gray-800 focus:border-cyber-green text-xs rounded px-2 py-1 text-white outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] text-gray-500 uppercase block font-mono mb-1">Instrucciones</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Por favor, describe qué debe analizar el estudiante..."
                  className="w-full bg-cyber-bg border border-gray-800 focus:border-cyber-green text-xs rounded px-2 py-1 text-white outline-none font-mono h-12 resize-none"
                />
              </div>

              <div className="flex justify-between items-center gap-2 pt-1">
                <div className="flex gap-2">
                  <select
                    value={newDifficulty}
                    onChange={(e) => setNewDifficulty(e.target.value as any)}
                    className="bg-cyber-bg border border-gray-800 text-[10px] font-mono text-gray-300 rounded px-1.5 py-1 outline-none"
                  >
                    <option value="Básico">Fácil</option>
                    <option value="Medio">Medio</option>
                    <option value="Avanzado">Avanzado</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="py-1 px-3 bg-cyber-green text-black font-display text-[10px] uppercase font-bold rounded hover:bg-green-400 transition cursor-pointer"
                >
                  Agregar a la Lista
                </button>
              </div>
            </form>

          </div>
        )}

        {/* METRICS & ANALYTICS TAB */}
        {activeTab === "analytics" && (
          <div className="space-y-4 font-mono text-xs">
            
            {/* Main numbers display */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-cyber-bg/80 border border-gray-900 rounded p-3 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-[9px] uppercase block">Errores de Análisis</span>
                  <span className="text-lg font-bold text-cyber-red">{analytics.errorCount}</span>
                </div>
                <Activity className="w-6 h-6 text-cyber-red/40" />
              </div>

              <div className="bg-cyber-bg/80 border border-gray-900 rounded p-3 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-[9px] uppercase block">Nota Calificación</span>
                  <span className={`text-lg font-bold ${
                    analytics.grade >= 70 ? "text-cyber-green" : "text-cyber-yellow"
                  }`}>
                    {analytics.grade} / 100
                  </span>
                </div>
                <Trophy className={`w-6 h-6 ${analytics.grade >= 70 ? "text-cyber-green/45" : "text-cyber-yellow/45"}`} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-cyber-bg/80 border border-gray-900 rounded p-3 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-[9px] uppercase block">Respuestas Correctas</span>
                  <span className="text-lg font-bold text-cyber-blue">
                    {analytics.correctAnswersCount}
                  </span>
                </div>
                <ShieldCheck className="w-6 h-6 text-cyber-blue/40" />
              </div>

              <div className="bg-cyber-bg/80 border border-gray-900 rounded p-3 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-[9px] uppercase block">Tiempo en Sintonía</span>
                  <span className="text-lg font-bold text-gray-200">
                    {Math.floor(analytics.totalTimeSeconds / 60)}m {analytics.totalTimeSeconds % 60}s
                  </span>
                </div>
                <Clock className="w-6 h-6 text-gray-600" />
              </div>
            </div>

            {/* States metadata */}
            <div className="p-3.5 rounded-lg bg-black/40 border border-gray-900 space-y-2">
              <h4 className="text-xs font-bold uppercase text-white font-display">
                Mapa de Dimensiones Habitadas (Estados Visitados)
              </h4>
              <p className="text-[11px] text-gray-400">
                Los estados que has logrado iluminar y habitar en esta sesión del multiverso:
              </p>
              
              <div className="flex items-center gap-3 pt-1">
                {["q0", "q1", "q2"].map((st) => {
                  const visited = analytics.visitedStatesSet.includes(st);
                  return (
                    <div
                      key={st}
                      className={`flex-1 py-2 rounded text-center border font-display text-sm font-bold ${
                        visited
                          ? "bg-cyber-green/10 border-cyber-green/30 text-cyber-green"
                          : "bg-cyber-bg/40 border-gray-950 text-gray-700"
                      }`}
                    >
                      {st} {visited ? "✓" : "—"}
                    </div>
                  );
                })}
              </div>

              <div className="text-[10px] text-gray-500 leading-relaxed pt-1.5 border-t border-gray-950">
                ⭐ <strong>Consejo del Profesor:</strong> Consigue activar los 3 estados haciendo pasar cadenas binarias exitosas como <strong>01</strong> para desbloquear la máxima calificación de rigor teórico.
              </div>
            </div>

            {/* Score booster list */}
            <div className="p-3.5 rounded-lg bg-cyber-bg/70 border border-cyan-950 flex items-center justify-between text-[11px]">
              <div>
                <span className="text-cyber-blue font-bold uppercase block text-[9px]">Siguiente logro académico</span>
                <span>Calcular ε-AFND con transición épsilon</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-cyber-blue/15 text-cyber-blue font-bold font-mono">
                +15 pts
              </span>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}

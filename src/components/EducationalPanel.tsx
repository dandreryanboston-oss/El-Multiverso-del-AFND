import React, { useState, useEffect } from "react";
import { Sparkles, Terminal, ArrowRight, CornerDownLeft, MessageSquare } from "lucide-react";
import { Timeline } from "../types";

interface EducationalPanelProps {
  inputString: string;
  steps: Array<{ stepIndex: number; activeStates: string[]; symbolRead: string | null }>;
  currentStep: number;
  activeStates: string[];
  epsilonMode: boolean;
  simulationFinished: boolean;
  isAccepted: boolean;
  triggerAIRequest: number; // Increment to trigger auto explanations
}

export default function EducationalPanel({
  inputString,
  steps,
  currentStep,
  activeStates,
  epsilonMode,
  simulationFinished,
  isAccepted,
  triggerAIRequest,
}: EducationalPanelProps) {
  const [aiText, setAiText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [customQuestion, setCustomQuestion] = useState<string>("");
  const [lastRequestedAction, setLastRequestedAction] = useState<string>("");

  // Fetch welcome text on start
  useEffect(() => {
    setIsLoading(true);
    fetch("/api/welcome")
      .then((res) => res.json())
      .then((data) => {
        setAiText(data.text || "");
        setIsLoading(false);
      })
      .catch(() => {
        setAiText(
          "### 🌌 ¡Sintonizando el Multiverso del AFND!\n\nSoy tu **Oráculo de Inteligencia Artificial**. Aquí verás explicaciones en tiempo real para entender el No-Determinismo y cómo transformarlo en AFD. Escribe una cadena y pulsa **Simular** para comenzar."
        );
        setIsLoading(false);
      });
  }, []);

  // Sync auto explanations on specific triggers
  useEffect(() => {
    if (triggerAIRequest === 0) return;
    
    // Auto-explain final simulation when finished
    if (simulationFinished) {
      handleRequestAI("explain_simulation");
    } else if (currentStep >= 0 && steps.length > 0) {
      handleRequestAI("explain_step");
    }
  }, [triggerAIRequest, simulationFinished]);

  const handleRequestAI = async (actionType: string, customPrompt?: string) => {
    setIsLoading(true);
    setLastRequestedAction(actionType);
    try {
      const body: any = {
        action: actionType,
        inputString,
        steps,
        currentStep,
        activeStates,
        mode: epsilonMode ? "epsilon" : "standard",
      };

      if (customPrompt) {
        body.customPrompt = customPrompt;
      }

      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setAiText(data.text || "No se ha podido sintonizar la respuesta del Oráculo.");
    } catch (e) {
      setAiText(
        `### ⚠️ Señal del Oráculo Interrumpida\n\nNo fue posible recibir la respuesta de la IA. No te preocupes, el autómata local funciona de maravilla. \n\n**Análisis Local de la simulación:**\n- Cadena actual: \`${inputString}\`\n- Pasos completados: ${currentStep}/${inputString.length}\n- Estados finales activos: \{${activeStates.join(", ")}\}\n- Estado: **${isAccepted ? "ACEPTADA ✅" : "RECHAZADA ❌"}**`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuestion.trim()) return;
    handleRequestAI("custom_question", customQuestion);
    setCustomQuestion("");
  };

  const handleSuggestionClick = (question: string) => {
    setCustomQuestion(question);
  };

  // Render helper for custom cyber-markdown
  const renderBoldText = (text: string) => {
    const parts = text.split(/\*\*([^*]+)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return (
          <strong key={i} className="text-cyber-green font-bold text-shadow-[0_0_6px_rgba(0,255,102,0.4)]">
            {part}
          </strong>
        );
      }
      
      // Inline code
      const codeParts = part.split(/`([^`]+)`/g);
      return codeParts.map((sub, j) => {
        if (j % 2 === 1) {
          return (
            <code
              key={j}
              className="bg-cyber-bg px-1.5 py-0.5 rounded border border-cyber-blue/30 text-cyber-blue font-mono text-xs"
            >
              {sub}
            </code>
          );
        }
        return sub;
      });
    });
  };

  const parseMarkdownToReact = (markdown: string) => {
    if (!markdown) return null;
    return markdown.split("\n").map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("###")) {
        return (
          <h3
            key={idx}
            className="text-lg font-bold text-cyber-blue mt-4 mb-2 font-display uppercase tracking-wider border-b border-cyber-blue/20 pb-1 flex items-center gap-2"
          >
            <Terminal className="w-4 h-4 text-cyber-blue" />
            {trimmed.replace("###", "").trim()}
          </h3>
        );
      }
      if (trimmed.startsWith("##")) {
        return (
          <h2
            key={idx}
            className="text-xl font-bold text-cyber-pink mt-5 mb-2 font-display uppercase tracking-wider border-l-2 border-cyber-pink pl-2"
          >
            {trimmed.replace("##", "").trim()}
          </h2>
        );
      }
      if (trimmed.startsWith("#")) {
        return (
          <h1
            key={idx}
            className="text-2xl font-black text-cyber-green mt-6 mb-3 font-display uppercase tracking-widest text-shadow-sm"
          >
            {trimmed.replace("#", "").trim()}
          </h1>
        );
      }
      if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        const content = trimmed.slice(1).trim();
        return (
          <li key={idx} className="ml-5 list-disc text-gray-300 font-sans my-1 leading-relaxed text-sm">
            {renderBoldText(content)}
          </li>
        );
      }
      if (trimmed === "") {
        return <div key={idx} className="h-2" />;
      }
      return (
        <p key={idx} className="text-gray-300 text-sm font-sans my-1 leading-relaxed">
          {renderBoldText(trimmed)}
        </p>
      );
    });
  };

  // Suggest academic questions
  const suggestions = [
    "¿Qué es la ε-clausura?",
    "¿Por qué q0 bifurca con 0?",
    "Explicar conversión AFND a AFD",
    "¿Cuál es el lenguaje de este AFND?",
    "¿Qué pasa con los universos colapsados?"
  ];

  return (
    <div className="cyber-panel-pink rounded-xl p-5 shadow-2xl relative overflow-hidden flex flex-col h-full min-h-[400px]">
      {/* Background neon vibe decoration */}
      <div className="absolute right-0 top-0 w-32 h-32 bg-cyber-pink/5 rounded-full blur-3xl pointer-events-none" />
      
      {/* Panel header */}
      <div className="flex items-center justify-between border-b border-cyber-pink/20 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1 px-2 rounded bg-cyber-pink/15 text-cyber-pink text-xs uppercase font-display border border-cyber-pink/30 animate-pulse-cyber">
            AI ORACLE SYSTEM
          </div>
          <h2 className="text-lg font-bold font-display text-white tracking-wide uppercase">
            Sintonizador del Oráculo
          </h2>
        </div>
        <Sparkles className="w-5 h-5 text-cyber-pink" />
      </div>

      {/* Main text box display */}
      <div className="flex-1 bg-cyber-bg/90 border border-cyber-pink/10 rounded-lg p-4 overflow-y-auto mb-4 font-mono select-text max-h-[380px] min-h-[220px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full space-y-3">
            <span className="relative flex h-8 w-8">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyber-pink opacity-75"></span>
              <span className="relative inline-flex rounded-full h-8 w-8 bg-cyber-pink/40 border border-cyber-pink"></span>
            </span>
            <p className="text-xs text-cyber-pink tracking-widest uppercase animate-pulse-cyber">
              Extrayendo lección del multiverso...
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {parseMarkdownToReact(aiText)}
          </div>
        )}
      </div>

      {/* Manual Request Buttons */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          onClick={() => handleRequestAI("general")}
          className="p-1.5 rounded text-xs uppercase font-display border border-gray-700 hover:border-cyber-blue bg-cyber-bg text-gray-300 hover:text-cyber-blue transition duration-150 text-center"
        >
          ¿Qué es un AFND?
        </button>
        <button
          onClick={() => handleRequestAI("explain_conversion")}
          disabled={inputString === ""}
          className="p-1.5 rounded text-xs uppercase font-display border border-gray-700 hover:border-cyber-green bg-cyber-bg text-gray-300 hover:text-cyber-green transition duration-150 disabled:opacity-40 disabled:cursor-not-allowed text-center"
        >
          Explicar Conversión
        </button>
      </div>

      {/* Quick academic Suggestions */}
      <div className="mb-4">
        <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
          <MessageSquare className="w-3 h-3 text-cyber-pink" /> Preguntas Académicas Frecuentes
        </div>
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSuggestionClick(q)}
              className="text-[10px] bg-cyber-bg/50 border border-gray-800 hover:border-cyber-pink/30 hover:bg-cyber-pink/10 rounded px-2 py-1 text-gray-300 transition duration-150"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Custom question form */}
      <form onSubmit={handleAskQuestion} className="relative mt-auto">
        <input
          type="text"
          value={customQuestion}
          onChange={(e) => setCustomQuestion(e.target.value)}
          placeholder="Pregunta algo al oráculo del multiverso..."
          className="w-full bg-cyber-bg/90 border border-gray-800 focus:border-cyber-pink rounded-lg px-3 py-2 text-xs text-white focus:outline-none pr-10 font-mono"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-cyber-pink transition duration-150"
          title="Enviar pregunta"
        >
          <CornerDownLeft className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

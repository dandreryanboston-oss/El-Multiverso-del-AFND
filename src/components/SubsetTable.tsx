import React from "react";
import { Table, CheckCircle2, ChevronRight, HelpCircle } from "lucide-react";
import { SubsetRow } from "../types";

interface SubsetTableProps {
  epsilonMode: boolean;
  activeStates: string[];
}

export default function SubsetTable({ epsilonMode, activeStates }: SubsetTableProps) {
  // Determine active macrostate based on NFA states
  const getActiveStateLabel = (states: string[]): string | null => {
    if (states.length === 0) return null;
    const sorted = [...states].sort();
    if (sorted.length === 1 && sorted[0] === "q0") return "A";
    if (sorted.length === 2 && sorted[0] === "q0" && sorted[1] === "q1") return "B";
    if (sorted.includes("q2")) return "C";
    return null;
  };

  const activeLabel = getActiveStateLabel(activeStates);

  // Define rows matching standard AFND to AFD conversion
  const rows: SubsetRow[] = [
    {
      label: "A",
      states: ["q0"],
      statesStr: "{q0}",
      on0: {
        targetStates: ["q0", "q1"],
        targetStatesStr: "{q0, q1}",
        targetLabel: "B",
      },
      on1: {
        targetStates: ["q0"],
        targetStatesStr: "{q0}",
        targetLabel: "A",
      },
      isAcceptance: false,
    },
    {
      label: "B",
      states: ["q0", "q1"],
      statesStr: "{q0, q1}",
      on0: {
        targetStates: ["q0", "q1"],
        targetStatesStr: "{q0, q1}",
        targetLabel: "B",
      },
      on1: {
        targetStates: ["q0", "q2"],
        targetStatesStr: "{q0, q2}",
        targetLabel: "C",
      },
      isAcceptance: false,
    },
    {
      label: "C",
      states: ["q0", "q2"],
      statesStr: epsilonMode ? "{q0, q2}" : "{q0, q2}",
      on0: {
        targetStates: ["q0", "q1"],
        targetStatesStr: "{q0, q1}",
        targetLabel: "B",
      },
      on1: {
        targetStates: ["q0"],
        targetStatesStr: "{q0}",
        targetLabel: "A",
      },
      isAcceptance: true,
    },
  ];

  return (
    <div className="cyber-panel rounded-xl p-5 shadow-2xl relative overflow-hidden flex flex-col h-full">
      {/* Background cyber ornament */}
      <div className="absolute right-0 top-0 w-32 h-32 bg-cyber-blue/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyber-blue/20 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Table className="w-5 h-5 text-cyber-blue" />
          <h2 className="text-lg font-bold font-display text-white tracking-wide uppercase">
            Tabla de Conversión (Subconjuntos)
          </h2>
        </div>
        <div className="text-[10px] text-gray-400 bg-cyber-bg/50 border border-gray-800 rounded px-2 py-0.5 font-mono">
          EQUIVALENCIA MATEMÁTICA
        </div>
      </div>

      {/* Table block */}
      <div className="overflow-x-auto rounded-lg border border-gray-800 bg-cyber-bg/40">
        <table className="w-full text-left border-collapse text-xs font-mono">
          <thead>
            <tr className="border-b border-gray-800 bg-cyber-card text-gray-300">
              <th className="p-3 uppercase">DFA Estado</th>
              <th className="p-3 uppercase">Composición AFND</th>
              <th className="p-3 uppercase">Transición con 0</th>
              <th className="p-3 uppercase">Transición con 1</th>
              <th className="p-3 uppercase text-center">Aceptación (F)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isActive = activeLabel === row.label;
              return (
                <tr
                  key={row.label}
                  className={`border-b border-gray-950 transition duration-150 relative ${
                    isActive
                      ? "bg-cyber-blue/10 text-white font-bold border-l-4 border-l-cyber-blue"
                      : "text-gray-400 hover:bg-cyber-card/50"
                  }`}
                >
                  {/* DFA Estado */}
                  <td className="p-3 flex items-center gap-2">
                    {isActive && <ChevronRight className="w-3.5 h-3.5 text-cyber-blue animate-pulse" />}
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                        row.isAcceptance
                          ? "bg-cyber-green/10 text-cyber-green border border-cyber-green/30"
                          : "bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/30"
                      }`}
                    >
                      {row.label}
                    </span>
                  </td>

                  {/* Composition */}
                  <td className="p-3">
                    <span className="text-gray-300">{row.statesStr}</span>
                    {epsilonMode && row.label === "C" && (
                      <span className="text-[10px] text-cyber-yellow ml-1 block block-inline">
                        (ε-cl contiene q0)
                      </span>
                    )}
                  </td>

                  {/* Transition on 0 */}
                  <td className="p-3">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">
                        {row.label === "A" ? "δ({q0}, 0) =" : row.label === "B" ? "δ({q0, q1}, 0) =" : "δ({q0, q2}, 0) ="}
                      </span>
                      <span className="text-cyber-pink font-semibold">{row.on0.targetStatesStr}</span>
                      <span className="bg-cyber-bg px-1 rounded text-gray-500 text-[10px] border border-gray-900">
                        ({row.on0.targetLabel})
                      </span>
                    </div>
                  </td>

                  {/* Transition on 1 */}
                  <td className="p-3">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">
                        {row.label === "A" ? "δ({q0}, 1) =" : row.label === "B" ? "δ({q0, q1}, 1) =" : "δ({q0, q2}, 1) ="}
                      </span>
                      <span className="text-cyber-pink font-semibold">{row.on1.targetStatesStr}</span>
                      <span className="bg-cyber-bg px-1 rounded text-gray-500 text-[10px] border border-gray-900">
                        ({row.on1.targetLabel})
                      </span>
                    </div>
                  </td>

                  {/* Acceptance */}
                  <td className="p-3 text-center">
                    {row.isAcceptance ? (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyber-green/15 text-cyber-green border border-cyber-green/20">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>SÍ</span>
                      </div>
                    ) : (
                      <span className="text-gray-600">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mini note */}
      <div className="mt-3 flex gap-2 p-2.5 rounded bg-cyber-bg/50 border border-gray-800 text-[10px] text-gray-400 font-sans leading-relaxed">
        <HelpCircle className="w-4 h-4 text-cyber-blue shrink-0 mt-0.5" />
        <p>
          <strong>Lección del Oráculo:</strong> Nota cómo cada estado en el AFD representa el conjunto consolidado
          de estados que el AFND puede alcanzar en paralelo. Por ejemplo, leer <strong>0</strong> desde el
          inicio propaga bifurcaciones en el AFND tanto en <strong>q0</strong> como en <strong>q1</strong> simultáneamente. 
          En el AFD determinista, representamos esta fusión multiversal como el estado macro <strong>{`B = {q0, q1}`}</strong>.
        </p>
      </div>
    </div>
  );
}

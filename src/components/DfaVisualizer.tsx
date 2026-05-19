import React, { useEffect, useRef } from "react";
import cytoscape from "cytoscape";
import { HelpCircle, Layers } from "lucide-react";

interface DfaVisualizerProps {
  activeStates: string[];
  lastSymbol: string | null;
}

export default function DfaVisualizer({ activeStates, lastSymbol }: DfaVisualizerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);

  // Determine which DFA state matches the active NFA states set
  const getActiveDfaStateId = (nfaStates: string[]): string | null => {
    if (nfaStates.length === 0) return null;
    
    // Sort states to check equality
    const sorted = [...nfaStates].sort();
    
    // Check subsets
    // A = {q0}
    if (sorted.length === 1 && sorted[0] === "q0") return "A";
    
    // B = {q0, q1}
    if (sorted.length === 2 && sorted[0] === "q0" && sorted[1] === "q1") return "B";
    
    // C = {q0, q2} or containing q2
    if (sorted.includes("q2")) return "C";
    
    return null;
  };

  const activeDfaNode = getActiveDfaStateId(activeStates);

  useEffect(() => {
    if (!containerRef.current) return;

    // Define the DFA representation elements
    const elements: cytoscape.ElementDefinition[] = [
      // DFA Nodes
      {
        data: { id: "A", label: "A", sublabel: "{q0}" },
        position: { x: 100, y: 150 },
      },
      {
        data: { id: "B", label: "B", sublabel: "{q0, q1}" },
        position: { x: 260, y: 150 },
      },
      {
        data: { id: "C", label: "C", sublabel: "{q0, q2}" },
        position: { x: 420, y: 150 },
      },

      // DFA edges (determinism means exactly one transition per symbol)
      {
        data: { id: "A-0-B", source: "A", target: "B", label: "0" },
      },
      {
        data: { id: "A-1-A", source: "A", target: "A", label: "1" },
      },
      {
        data: { id: "B-0-B", source: "B", target: "B", label: "0" },
      },
      {
        data: { id: "B-1-C", source: "B", target: "C", label: "1" },
      },
      {
        data: { id: "C-0-B", source: "C", target: "B", label: "0" },
      },
      {
        data: { id: "C-1-A", source: "C", target: "A", label: "1" },
      },
    ];

    const style: any[] = [
      {
        selector: "node",
        style: {
          label: (ele) => `${ele.data("label")}\n${ele.data("sublabel")}`,
          "font-family": "Orbitron, sans-serif",
          "font-size": "11px",
          "font-weight": "bold",
          color: "#94a3b8",
          "text-valign": "center",
          "text-halign": "center",
          "text-wrap": "wrap",
          "background-color": "#131520",
          "border-color": "#ff007f", // Purple/pink edge
          "border-width": "3px",
          width: "65px",
          height: "65px",
          "transition-property": "background-color, border-color, border-width, color",
          "transition-duration": "0.3s",
        },
      },
      {
        selector: "#A",
        style: {
          "border-color": "#ff007f",
        },
      },
      {
        selector: "#B",
        style: {
          "border-color": "#ff007f",
        },
      },
      // Acceptance state is double ring
      {
        selector: "#C",
        style: {
          "border-style": "double",
          "border-width": "5px",
          "border-color": "#00ff66", // Neon green border for acceptance in DFA
        },
      },
      {
        selector: "edge",
        style: {
          label: "data(label)",
          "font-family": "Share Tech Mono, monospace",
          "font-size": "13px",
          "font-weight": "bold",
          color: "#ff007f",
          "text-margin-y": -12,
          "target-arrow-shape": "triangle",
          "target-arrow-color": "#1e293b",
          "line-color": "#1e293b",
          width: "2.5px",
          "curve-style": "bezier",
          "transition-property": "line-color, target-arrow-color, width, color",
          "transition-duration": "0.2s",
        },
      },
      // Custom curvatures to prevent overlapping in direct back-and-forth loops
      {
        selector: "#A-1-A",
        style: {
          "loop-direction": "220deg",
          "loop-sweep": "45deg",
          "control-point-step-size": "45px",
        },
      },
      {
        selector: "#B-0-B",
        style: {
          "loop-direction": "90deg",
          "loop-sweep": "45deg",
          "control-point-step-size": "45px",
        },
      },
      {
        selector: "#C-1-A",
        style: {
          "curve-style": "unbundled-bezier",
          "control-point-distances": [-90],
          "control-point-weights": [0.5],
          color: "#94a3b8",
        },
      },
      // ACTIVE HIGHLIGHT STYLES
      {
        selector: "node.active",
        style: {
          "background-color": "#ff007f", // Neon-pink active macro state
          color: "#ffffff",
          "border-color": "#ffffff",
        },
      },
      {
        selector: "edge.active",
        style: {
          "line-color": "#ff007f",
          "target-arrow-color": "#ff007f",
          color: "#ff007f",
          width: "4.5px",
        },
      },
    ];

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style,
      layout: {
        name: "preset",
      },
      userZoomingEnabled: false,
      userPanningEnabled: false,
      boxSelectionEnabled: false,
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
    };
  }, []);

  // Update active states and trigger transition highlights
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    // Reset styles
    cy.nodes().removeClass("active");
    cy.edges().removeClass("active");

    if (activeDfaNode) {
      cy.$(`#${activeDfaNode}`).addClass("active");

      // Highlight the active incoming transition based on last symbol
      if (lastSymbol !== null && lastSymbol !== undefined) {
        let edgeId = "";
        if (activeDfaNode === "B" && lastSymbol === "0") {
          // Could come from A, B, or C
          // Let's assume logical transition matching
          edgeId = "A-0-B"; // Default representation or match source
        } else if (activeDfaNode === "C" && lastSymbol === "1") {
          edgeId = "B-1-C";
        } else if (activeDfaNode === "A" && lastSymbol === "1") {
          edgeId = "C-1-A";
        }
        
        if (edgeId) {
          cy.$(`#${edgeId}`).addClass("active");
        }
      }
    }
  }, [activeDfaNode, lastSymbol]);

  return (
    <div className="cyber-panel rounded-xl p-5 shadow-2xl relative overflow-hidden h-full flex flex-col min-h-[360px]">
      {/* Accent lighting */}
      <div className="absolute right-0 bottom-0 w-32 h-32 bg-cyber-pink/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyber-pink/25 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-cyber-pink" />
          <h2 className="text-lg font-bold font-display text-white tracking-wide uppercase">
            Visualizador: AFD Equivalente
          </h2>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400 border border-gray-800 rounded px-2 py-0.5 bg-cyber-bg/50">
          <span className="w-2 h-2 rounded-full bg-cyber-pink animate-pulse" />
          Determinista
        </div>
      </div>

      {/* Cyber display container */}
      <div className="flex-1 min-h-[220px] bg-cyber-bg/60 border border-cyber-pink/10 rounded-lg relative overflow-hidden">
        {/* Scanlines decoration */}
        <div className="absolute inset-0 cyber-grid opacity-60 pointer-events-none" />
        
        <div className="absolute top-2 left-2 z-10 text-[9px] text-gray-500 font-mono space-y-0.5">
          <p>ESTADOS COMPUESTOS: A, B, C</p>
          <p>ESTADO INICIAL: A = {"{q0}"}</p>
          <p>ACEPTACIÓN (F): C = {"{q0, q2}"}</p>
        </div>

        {/* Cytoscape container */}
        <div ref={containerRef} className="w-full h-full relative" />
      </div>

      {/* Legend Indicators */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-[10px] text-gray-400 font-mono pt-2 border-t border-gray-900">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-cyber-pink inline-block" />
          <span>Macro-estado Activo</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-cyber-card border border-cyber-pink inline-block" />
          <span>Inactivo</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-cyber-card border-2 border-double border-cyber-green inline-block" />
          <span>Aceptación (C)</span>
        </div>
      </div>
    </div>
  );
}

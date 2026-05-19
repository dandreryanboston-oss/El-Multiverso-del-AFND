import React, { useEffect, useRef } from "react";
import cytoscape from "cytoscape";
import { HelpCircle, Network } from "lucide-react";

interface NfaVisualizerProps {
  activeStates: string[];
  epsilonMode: boolean;
  lastSymbol: string | null;
  animatingEdges: string[]; // Edges that should flash green / blue
}

export default function NfaVisualizer({
  activeStates,
  epsilonMode,
  lastSymbol,
  animatingEdges,
}: NfaVisualizerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Build the Cytoscape graph nodes and relationships
    const elements: cytoscape.ElementDefinition[] = [
      // Nodes
      {
        data: { id: "q0", label: "q0", sublabel: "INICIO" },
        position: { x: 100, y: 150 },
      },
      {
        data: { id: "q1", label: "q1", sublabel: "LEÍDO 0" },
        position: { x: 260, y: 150 },
      },
      {
        data: { id: "q2", label: "q2", sublabel: "¡ACEPTADO! (q2)" },
        position: { x: 420, y: 150 },
      },

      // Edges
      {
        data: { id: "q0-0-q0", source: "q0", target: "q0", label: "0" },
      },
      {
        data: { id: "q0-1-q0", source: "q0", target: "q0", label: "1" },
      },
      {
        data: { id: "q0-0-q1", source: "q0", target: "q1", label: "0" },
      },
      {
        data: { id: "q1-1-q2", source: "q1", target: "q2", label: "1" },
      },
    ];

    if (epsilonMode) {
      elements.push({
        data: { id: "q2-eps-q0", source: "q2", target: "q0", label: "ε" },
      });
    }

    const style: any[] = [
      {
        selector: "node",
        style: {
          label: "data(label)",
          "font-family": "Orbitron, sans-serif",
          "font-size": "14px",
          "font-weight": "bold",
          color: "#e2e8f0",
          "text-valign": "center",
          "text-halign": "center",
          "background-color": "#131520",
          "border-color": "#00e5ff",
          "border-width": "3px",
          width: "55px",
          height: "55px",
          "transition-property": "background-color, border-color, border-width",
          "transition-duration": "0.3s",
        },
      },
      {
        selector: "#q0",
        style: {
          "border-color": "#00e5ff",
        },
      },
      {
        selector: "#q2",
        style: {
          "border-style": "double",
          "border-width": "5px",
          "border-color": "#ff007f", // Cyber pink
        },
      },
      {
        selector: "edge",
        style: {
          label: "data(label)",
          "font-family": "Share Tech Mono, monospace",
          "font-size": "13px",
          "font-weight": "bold",
          color: "#00e5ff",
          "text-margin-y": -12,
          "target-arrow-shape": "triangle",
          "target-arrow-color": "#1e293b",
          "line-color": "#1e293b",
          width: "3px",
          "curve-style": "bezier",
          "transition-property": "line-color, target-arrow-color, width",
          "transition-duration": "0.2s",
        },
      },
      // Loop styling overrides so self loops don't overlap in q0
      {
        selector: "#q0-0-q0",
        style: {
          "loop-direction": "180deg",
          "loop-sweep": "40deg",
          "control-point-step-size": "50px",
        },
      },
      {
        selector: "#q0-1-q0",
        style: {
          "loop-direction": "260deg",
          "loop-sweep": "40deg",
          "control-point-step-size": "50px",
        },
      },
      // Epsilon Bezier curve routing below the states
      {
        selector: "#q2-eps-q0",
        style: {
          "curve-style": "unbundled-bezier",
          "control-point-distances": [-90],
          "control-point-weights": [0.5],
          "line-style": "dashed",
          color: "#ffea00",
          "line-color": "#ffea00", // Gold-yellow for epsilon
          "target-arrow-color": "#ffea00",
        },
      },
      // ACTIVE/HIGHLIGHT STYLES
      {
        selector: "node.active",
        style: {
          "background-color": "#00ff66", // Cyber green
          "border-color": "#ffffff",
          color: "#090a0f",
        },
      },
      {
        selector: "edge.active",
        style: {
          "line-color": "#00ff66",
          "target-arrow-color": "#00ff66",
          color: "#00ff66",
          width: "5px",
        },
      },
      {
        selector: "edge.animating-active",
        style: {
          "line-color": "#00ff66",
          "target-arrow-color": "#00ff66",
          color: "#00ff66",
          width: "6px",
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
  }, [epsilonMode]);

  // Handle active states and transition edge highlights
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    // Reset classes
    cy.nodes().removeClass("active");
    cy.edges().removeClass("active animating-active");

    // Apply active node highlights
    activeStates.forEach((state) => {
      cy.$(`#${state}`).addClass("active");
    });

    // Apply active/animating edges highlights
    animatingEdges.forEach((edgeId) => {
      cy.$(`#${edgeId}`).addClass("animating-active");
    });
  }, [activeStates, animatingEdges, lastSymbol]);

  return (
    <div className="cyber-panel rounded-xl p-5 shadow-2xl relative overflow-hidden h-full flex flex-col min-h-[360px]">
      {/* Background cyber accent decoration */}
      <div className="absolute left-0 bottom-0 w-32 h-32 bg-cyber-blue/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyber-blue/25 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-cyber-blue" />
          <h2 className="text-lg font-bold font-display text-white tracking-wide uppercase">
            {epsilonMode ? "Visualizador: Epsilon-AFND (ε-AFND)" : "Visualizador: AFND Original"}
          </h2>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400 border border-gray-800 rounded px-2 py-0.5 bg-cyber-bg/50">
          <span className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
          Métrico de Transición
        </div>
      </div>

      {/* Visualization Canvas Container */}
      <div className="flex-1 min-h-[220px] bg-cyber-bg/60 border border-cyber-blue/10 rounded-lg relative overflow-hidden">
        {/* Radar grids decoration */}
        <div className="absolute inset-0 cyber-grid opacity-65 pointer-events-none" />
        
        {/* Floating Node Labels details */}
        <div className="absolute top-2 left-2 z-10 text-[9px] text-gray-500 font-mono space-y-0.5">
          <p>SIGMA (Σ): {"{0, 1}"}</p>
          <p>ESTADO INICIAL: q0</p>
          <p>ACEPTACIÓN (F): {"{q2}"}</p>
        </div>

        {/* Cytoscape element canvas */}
        <div ref={containerRef} className="w-full h-full relative" />
      </div>

      {/* Legend Indicators */}
      <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2 text-[10px] text-gray-400 font-mono pt-2 border-t border-gray-900">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-cyber-green inline-block" />
          <span>Activo Actual</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-cyber-card border border-cyber-blue inline-block" />
          <span>Pasivo / Inactivo</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-cyber-card border-2 border-double border-cyber-pink inline-block" />
          <span>Aceptación (q2)</span>
        </div>
        {epsilonMode && (
          <div className="flex items-center gap-1.5">
            <span className="w-6 h-0.5 border-t border-dashed border-cyber-yellow inline-block" />
            <span>Épsilon (ε) Loop</span>
          </div>
        )}
      </div>
    </div>
  );
}

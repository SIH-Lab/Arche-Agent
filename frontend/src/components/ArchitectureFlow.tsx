"use client";

import React from "react";
import { ReactFlow, Background, Node, Edge, MarkerType } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const NODES: Node[] = [
  {
    id: "1",
    position: { x: 10, y: 65 },
    data: { label: "1. ICP & Lead Discovery\n(CSV, URL, Manual)" },
    style: { background: "#ffffff", color: "#09090b", border: "1px solid #18181b", borderRadius: 8, fontSize: 11, fontWeight: 600, padding: 10, width: 155, textAlign: "center" },
  },
  {
    id: "2",
    position: { x: 190, y: 65 },
    data: { label: "2. Research LLM\n(Local Ollama Extraction)" },
    style: { background: "#fafafa", color: "#09090b", border: "1px solid #d4d4d8", borderRadius: 8, fontSize: 11, fontWeight: 600, padding: 10, width: 155, textAlign: "center" },
  },
  {
    id: "3",
    position: { x: 370, y: 15 },
    data: { label: "3A. Evidence Verifier\n(Exact Quote Matching)" },
    style: { background: "#ffffff", color: "#09090b", border: "1px dashed #18181b", borderRadius: 8, fontSize: 11, fontWeight: 600, padding: 10, width: 160, textAlign: "center" },
  },
  {
    id: "4",
    position: { x: 370, y: 120 },
    data: { label: "3B. PPLX-Decider v1.3\n(OpenRouter Decisions API)" },
    style: { background: "#09090b", color: "#ffffff", border: "1px solid #09090b", borderRadius: 8, fontSize: 11, fontWeight: 600, padding: 10, width: 165, textAlign: "center" },
  },
  {
    id: "5",
    position: { x: 565, y: 65 },
    data: { label: "4. Python Scoring Engine\n(Reproducible Weights)" },
    style: { background: "#ffffff", color: "#09090b", border: "1px solid #18181b", borderRadius: 8, fontSize: 11, fontWeight: 600, padding: 10, width: 160, textAlign: "center" },
  },
  {
    id: "6",
    position: { x: 755, y: 65 },
    data: { label: "5. Founder Review Gate\n(& Grounded Outreach)" },
    style: { background: "#09090b", color: "#ffffff", border: "2px solid #09090b", borderRadius: 8, fontSize: 11, fontWeight: 700, padding: 10, width: 165, textAlign: "center" },
  },
];

const EDGES: Edge[] = [
  { id: "e1-2", source: "1", target: "2", style: { stroke: "#18181b", strokeWidth: 1.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#18181b" } },
  { id: "e2-3", source: "2", target: "3", style: { stroke: "#18181b", strokeWidth: 1.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#18181b" } },
  { id: "e2-4", source: "2", target: "4", style: { stroke: "#18181b", strokeWidth: 1.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#18181b" } },
  { id: "e3-5", source: "3", target: "5", style: { stroke: "#52525b", strokeWidth: 1.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#52525b" } },
  { id: "e4-5", source: "4", target: "5", style: { stroke: "#18181b", strokeWidth: 1.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#18181b" } },
  { id: "e5-6", source: "5", target: "6", style: { stroke: "#18181b", strokeWidth: 1.5 }, markerEnd: { type: MarkerType.ArrowClosed, color: "#18181b" } },
];

export default function ArchitectureFlow() {
  return (
    <div className="h-64 w-full border border-zinc-200 rounded-xl bg-white overflow-hidden">
      <ReactFlow
        nodes={NODES}
        edges={EDGES}
        fitView
        nodesDraggable={false}
        nodesConnectable={false}
        zoomOnScroll={false}
        panOnDrag={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#e4e4e7" gap={18} />
      </ReactFlow>
    </div>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import { SceneManager } from "../core/SceneManager";
import { Person } from "../types/Person";
import { authService } from "../services/authService";

interface VisualizerProps {
  data: Person[];
}

type LayoutType = "table" | "sphere" | "helix" | "grid";

export default function Visualizer({ data }: VisualizerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const managerRef = useRef<SceneManager | null>(null);
  
  const [activeLayout, setActiveLayout] = useState<LayoutType>("table");
  const [username, setUsername] = useState<string>("Developer");

  // Load session username
  useEffect(() => {
    authService.getCurrentUserSession().then((session) => {
      if (session?.name) {
        setUsername(session.name);
      }
    });
  }, []);

  // Initialize Three.js scene context on mount
  useEffect(() => {
    if (!mountRef.current) return;

    const manager = new SceneManager(mountRef.current);
    managerRef.current = manager;

    console.log("Visualizer: Initializing SceneManager with data length:", data.length);
    manager.initialize(data, activeLayout);

    // Bind viewport adjustment listeners
    const handleResize = () => {
      if (!mountRef.current || !managerRef.current) return;
      managerRef.current.resize(
        mountRef.current.clientWidth,
        mountRef.current.clientHeight
      );
    };
    window.addEventListener("resize", handleResize);

    // Teardown unmount cleanup separate from React lifecycle
    return () => {
      window.removeEventListener("resize", handleResize);
      if (managerRef.current) {
        console.log("Visualizer: Disposing SceneManager...");
        managerRef.current.dispose();
        managerRef.current = null;
      }
    };
  }, []); // Run once on mount

  const isFirstDataRun = useRef(true);

  // Handle data updates reactively using the diffing strategy
  useEffect(() => {
    if (isFirstDataRun.current) {
      isFirstDataRun.current = false;
      return;
    }
    if (managerRef.current) {
      managerRef.current.updateData(data, activeLayout);
    }
  }, [data]);

  const handleLayoutSwitch = (layout: LayoutType) => {
    if (!managerRef.current) return;
    
    // Click debouncing check: ignore input if tween transition is active
    if (managerRef.current.isTransitioning) {
      console.warn("Visualizer: Layout transformation in progress, click debounced.");
      return;
    }

    setActiveLayout(layout);
    managerRef.current.transformLayout(layout, 1000);
  };

  const handleSignOut = () => {
    authService.logout();
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-black select-none font-sans">
      {/* Three.js DOM Canvas Mount Point */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full z-0" />

      {/* Top HUD Controls */}
      <div className="absolute top-6 left-6 right-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 z-10 pointer-events-none">
        <div className="p-4 rounded-xl border border-zinc-850 bg-zinc-950/60 backdrop-blur-md shadow-2xl pointer-events-auto flex items-center gap-4">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-wide uppercase">
              TENSOR FLOW 3D
            </h1>
            <p className="text-[10px] text-zinc-500 font-mono">
              ENGINE: CSS3D • NODES: {data.length} • ACTIVE: {activeLayout.toUpperCase()}
            </p>
          </div>
        </div>

        <div className="flex gap-3 pointer-events-auto w-full md:w-auto justify-end">
          <div className="flex items-center gap-3 px-4 rounded-xl border border-zinc-850 bg-zinc-950/60 backdrop-blur-md text-xs font-mono text-zinc-300">
            <span>{username}</span>
          </div>
          <button
            onClick={handleSignOut}
            className="px-4 h-10 text-xs font-bold rounded-xl border border-zinc-800 bg-zinc-950 hover:bg-zinc-900 transition-all text-red-400"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Bottom Floating Control Console */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 pointer-events-auto">
        <div className="flex items-center gap-2 p-1.5 rounded-2xl border border-zinc-850 bg-zinc-950/60 backdrop-blur-md shadow-[0_0_50px_rgba(0,0,0,0.8)]">
          <button
            onClick={() => handleLayoutSwitch("table")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              activeLayout === "table"
                ? "bg-white text-black shadow-lg"
                : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
            }`}
          >
            Table
          </button>
          <button
            onClick={() => handleLayoutSwitch("sphere")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              activeLayout === "sphere"
                ? "bg-white text-black shadow-lg"
                : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
            }`}
          >
            Sphere
          </button>
          <button
            onClick={() => handleLayoutSwitch("helix")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              activeLayout === "helix"
                ? "bg-white text-black shadow-lg"
                : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
            }`}
          >
            Helix
          </button>
          <button
            onClick={() => handleLayoutSwitch("grid")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              activeLayout === "grid"
                ? "bg-white text-black shadow-lg"
                : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
            }`}
          >
            Grid
          </button>
        </div>
      </div>

      {/* Background Neon Grid Accent Lines */}
      <div className="absolute inset-0 border border-zinc-900/40 pointer-events-none z-[-1] bg-[linear-gradient(to_right,#0c0c0c_1px,transparent_1px),linear-gradient(to_bottom,#0c0c0c_1px,transparent_1px)] bg-[size:4rem_4rem]" />
    </div>
  );
}

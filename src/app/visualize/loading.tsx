import React from "react";

export default function VisualizeLoading() {
  return (
    <div className="relative w-full h-screen bg-black flex flex-col items-center justify-center font-sans overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="relative z-10 flex flex-col items-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        <div className="text-center space-y-1">
          <h2 className="text-sm font-bold text-white uppercase tracking-widest">
            Loading 3D Scene Matrix
          </h2>
          <p className="text-xs text-zinc-500 font-mono">
            Fetching dataset and parsing spatial targets...
          </p>
        </div>
      </div>
    </div>
  );
}

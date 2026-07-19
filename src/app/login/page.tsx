import React from "react";
import LoginButton from "../../components/LoginButton";

export const metadata = {
  title: "Login | Interactive 3D Data Visualizer",
  description: "Secure login portal to visualize large datasets in three-dimensional interactive space.",
};

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-black overflow-hidden font-sans">
      {/* Background Animated Gradient Orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <div className="relative z-10 w-full flex flex-col items-center space-y-8 px-4">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-zinc-950 border border-zinc-800 shadow-[0_0_15px_rgba(99,102,241,0.15)] mb-2">
            <svg className="w-8 h-8 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14 10l-2 1m0 0l-2 1m2-1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            TENSOR <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">FLOW</span>
          </h1>
          <p className="max-w-xs text-zinc-400 text-sm tracking-wide uppercase">
            3D Particle Layout Engine
          </p>
        </div>

        {/* Login Button Card */}
        <LoginButton />

        {/* System Telemetry Footer */}
        <div className="text-xs text-zinc-600 tracking-wider uppercase select-none">
          SECURE CONNECTION ENFORCED • TLS 1.3
        </div>
      </div>
    </div>
  );
}

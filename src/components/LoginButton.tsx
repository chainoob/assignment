"use client";

import React, { useState } from "react";
import { authService } from "../services/authService";

export default function LoginButton() {
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingMock, setLoadingMock] = useState(false);
  const [username, setUsername] = useState("Developer");

  const handleGoogleLogin = async () => {
    setLoadingGoogle(true);
    try {
      await authService.loginWithGoogle();
    } catch (err) {
      console.error("Google Auth failed", err);
      setLoadingGoogle(false);
    }
  };

  const handleMockLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoadingMock(true);
    try {
      await authService.loginWithCredentials(username);
    } catch (err) {
      console.error("Local login failed", err);
      setLoadingMock(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 rounded-2xl border border-zinc-800 bg-zinc-950/80 backdrop-blur-xl shadow-2xl space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold tracking-tight text-white">
          Access Data Visualizer
        </h2>
        <p className="text-sm text-zinc-400">
          Sign in to view the interactive 3D particle engine
        </p>
      </div>

      <div className="space-y-4">
        {/* Google OAuth Provider */}
        <button
          onClick={handleGoogleLogin}
          disabled={loadingGoogle || loadingMock}
          className="flex w-full items-center justify-center gap-3 h-12 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-semibold transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.05)] hover:shadow-[0_0_25px_rgba(255,255,255,0.15)] disabled:opacity-50"
        >
          {loadingGoogle ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-950 border-t-transparent" />
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
          )}
          Sign in with Google
        </button>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-zinc-800"></div>
          <span className="flex-shrink mx-4 text-zinc-500 text-xs uppercase tracking-widest">
            or development bypass
          </span>
          <div className="flex-grow border-t border-zinc-800"></div>
        </div>

        {/* Local Bypass Credentials Provider */}
        <form onSubmit={handleMockLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">
              Profile Name
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter developer name"
              disabled={loadingGoogle || loadingMock}
              className="w-full px-4 h-11 bg-zinc-900 border border-zinc-850 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-700 transition duration-200"
            />
          </div>
          <button
            type="submit"
            disabled={loadingGoogle || loadingMock || !username.trim()}
            className="w-full h-11 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold transition-all duration-300 border border-zinc-700 hover:border-zinc-600 disabled:opacity-50"
          >
            {loadingMock ? (
              <div className="h-5 w-5 animate-spin mx-auto rounded-full border-2 border-white border-t-transparent" />
            ) : (
              "Bypass Authentication Gate"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight, Loader2, Scale } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface AuthFormProps {
  mode: "login" | "register";
}

export default function AuthForm({ mode }: AuthFormProps) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [success, setSuccess]   = useState<string | null>(null);
  const supabase = createClient();

  const isLogin = mode === "login";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = "/chat";
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) throw error;
        setSuccess("Vérifie ta boîte mail pour confirmer ton compte.");
      }
    } catch (err: any) {
      setError(err.message ?? "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setGLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message ?? "Erreur Google.");
      setGLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0,  scale: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Card */}
      <div
        className="rounded-3xl p-8 shadow-card"
        style={{
          background: "rgba(17, 17, 20, 0.9)",
          border: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "saturate(180%) blur(28px)",
          WebkitBackdropFilter: "saturate(180%) blur(28px)",
        }}
      >
        {/* Logo + Title */}
        <div className="text-center mb-8">
          <motion.div
            style={{ transform: "scale(2)" }}
            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-5"
          >
             <img
          src="/saha-logo-final.png"
          alt="SAHA"
          style={{ transform: "scale(1)" }}
          className="w-8 h-8 rounded-xl object-contain flex-shrink-0"
        />
          </motion.div>

          <h1 className="text-2xl font-semibold text-text-primary tracking-tight">
            {isLogin ? "Bon retour" : "Créer un compte"}
          </h1>
          <p className="text-text-secondary text-sm mt-1.5">
            {isLogin
              ? "Connecte-toi à ton espace SAHA"
              : "Rejoins SAHA, ton compagnon IA"}
          </p>
        </div>

        {/* Google Button */}
        <motion.button
          onClick={handleGoogle}
          disabled={gLoading}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-2xl bg-bg-elevated border border-border hover:border-border-focus/40 transition-all text-text-primary text-sm font-medium mb-5 disabled:opacity-50"
        >
          {gLoading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <GoogleIcon />
          )}
          {gLoading ? "Redirection…" : "Continuer avec Google"}
        </motion.button>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1 h-px bg-border" />
          <span className="text-text-muted text-xs">ou</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Email */}
          <div>
            <label className="block text-text-secondary text-xs font-medium mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="toi@exemple.com"
              required
              autoComplete="email"
              className="w-full px-4 py-3 bg-bg-input border border-border rounded-xl text-text-primary text-sm placeholder:text-text-muted outline-none focus:border-accent-blue/50 focus:ring-2 focus:ring-accent-blue/10 transition-all"
            />
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-text-secondary text-xs font-medium">
                Mot de passe
              </label>
              {isLogin && (
                <button
                  type="button"
                  className="text-text-tertiary text-xs hover:text-text-secondary transition-colors"
                >
                  Oublié ?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isLogin ? "Ton mot de passe" : "Minimum 8 caractères"}
                required
                minLength={8}
                autoComplete={isLogin ? "current-password" : "new-password"}
                className="w-full px-4 py-3 pr-11 bg-bg-input border border-border rounded-xl text-text-primary text-sm placeholder:text-text-muted outline-none focus:border-accent-blue/50 focus:ring-2 focus:ring-accent-blue/10 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Error / Success */}
          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{   opacity: 0, height: 0 }}
                className="text-red-400 text-xs px-3 py-2 bg-red-400/10 border border-red-400/20 rounded-lg"
              >
                {error}
              </motion.p>
            )}
            {success && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{   opacity: 0, height: 0 }}
                className="text-green-400 text-xs px-3 py-2 bg-green-400/10 border border-green-400/20 rounded-lg"
              >
                {success}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={!loading ? { scale: 1.01 } : undefined}
            whileTap={!loading  ? { scale: 0.99 } : undefined}
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold transition-all mt-1",
              loading
                ? "bg-accent-blue/50 text-white/70 cursor-not-allowed"
                : "bg-accent-blue hover:bg-accent-blue/90 text-white shadow-glow"
            )}
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                {isLogin ? "Se connecter" : "Créer mon compte"}
                <ArrowRight size={15} strokeWidth={2.5} />
              </>
            )}
          </motion.button>
        </form>

        {/* Switch link */}
        <p className="text-center text-text-tertiary text-xs mt-6">
          {isLogin ? "Pas encore de compte ? " : "Déjà un compte ? "}
          <Link
            href={isLogin ? "/auth/register" : "/auth/login"}
            className="text-accent-blue hover:text-accent-blue/80 font-medium transition-colors"
          >
            {isLogin ? "Créer un compte" : "Se connecter"}
          </Link>
        </p>
      </div>
    </motion.div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path
        d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"
        fill="#34A853"
      />
      <path
        d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
        fill="#EA4335"
      />
    </svg>
  );
}

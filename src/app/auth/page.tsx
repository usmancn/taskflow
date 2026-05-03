"use client";
import { Suspense } from "react";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, UserPlus, Kanban, Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

function AuthForm() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<"login" | "register">(
    searchParams.get("tab") === "register" ? "register" : "login"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register, currentUser, init } = useAuthStore();
  const router = useRouter();

  useEffect(() => { init(); }, []);
  useEffect(() => { if (currentUser) router.replace("/dashboard"); }, [currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    await new Promise((r) => setTimeout(r, 300));
    if (tab === "login") {
      const result = login(email, password);
      if (!result.ok) setError(result.error ?? "Hata oluştu.");
      else router.push("/dashboard");
    } else {
      if (!name.trim()) { setError("İsim alanı zorunludur."); setLoading(false); return; }
      if (password.length < 6) { setError("Şifre en az 6 karakter olmalı."); setLoading(false); return; }
      const result = register(name, email, password);
      if (!result.ok) setError(result.error ?? "Hata oluştu.");
      else router.push("/dashboard");
    }
    setLoading(false);
  };

  const inputClass = "w-full bg-slate-900/60 border border-slate-700 text-white placeholder:text-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
      </div>
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center justify-center w-16 h-16 bg-violet-600 rounded-2xl mb-4 shadow-lg shadow-violet-900/50 hover:bg-violet-500 transition-colors">
            <Kanban size={32} className="text-white" />
          </Link>
          <h1 className="text-3xl font-bold text-white tracking-tight">TaskFlow</h1>
          <p className="text-slate-400 mt-1 text-sm">Akıllı görev yönetimi, sürükle & bırak</p>
        </div>
        <div className="bg-slate-800/80 backdrop-blur border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex">
            <button onClick={() => { setTab("login"); setError(""); }} className={`flex-1 py-4 text-sm font-medium transition-all ${tab === "login" ? "text-violet-400 border-b-2 border-violet-500 bg-slate-800" : "text-slate-500 hover:text-slate-300 border-b border-slate-700"}`}>
              <LogIn size={15} className="inline mr-1.5" />Giriş Yap
            </button>
            <button onClick={() => { setTab("register"); setError(""); }} className={`flex-1 py-4 text-sm font-medium transition-all ${tab === "register" ? "text-violet-400 border-b-2 border-violet-500 bg-slate-800" : "text-slate-500 hover:text-slate-300 border-b border-slate-700"}`}>
              <UserPlus size={15} className="inline mr-1.5" />Kayıt Ol
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {tab === "register" && (
              <div>
                <label className="text-xs text-slate-400 mb-1.5 block font-medium">Ad Soyad</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ahmet Yılmaz" className={inputClass} required />
              </div>
            )}
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block font-medium">E-posta</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ornek@email.com" className={inputClass} required />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block font-medium">Şifre</label>
              <div className="relative">
                <input type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className={`${inputClass} pr-12`} required />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {error && <div className="bg-rose-900/30 border border-rose-500/40 rounded-xl px-4 py-3 text-sm text-rose-300">{error}</div>}
            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Lütfen bekleyin...</span>
                : tab === "login" ? "Giriş Yap" : "Hesap Oluştur"}
            </Button>
            {tab === "login" && (
              <p className="text-center text-xs text-slate-500">
                Hesabın yok mu?{" "}
                <button type="button" onClick={() => setTab("register")} className="text-violet-400 hover:text-violet-300 font-medium">Kayıt ol</button>
              </p>
            )}
          </form>
        </div>
        <p className="text-center mt-4 text-xs text-slate-600">
          <Link href="/" className="hover:text-slate-400 transition-colors">← Ana Sayfaya Dön</Link>
        </p>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <AuthForm />
    </Suspense>
  );
}

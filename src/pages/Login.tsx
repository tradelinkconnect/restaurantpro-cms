import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Flame, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, isAdmin, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { document.title = "Admin Login | RestaurantPro"; }, []);
  if (!isLoading && isAuthenticated && isAdmin) return <Navigate to="/admin/dashboard" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) return setError("Email and password are required.");
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.success) return setError(result.error ?? "Login failed.");
    const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
    navigate(from?.startsWith("/admin") ? from : "/admin/dashboard", { replace: true });
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white grid place-items-center p-6">
      <section className="w-full max-w-md rounded-3xl border border-amber-700/30 bg-zinc-900 p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-8"><div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-red-700 grid place-items-center"><Flame /></div><div><h1 className="text-xl font-bold">RestaurantPro CMS</h1><p className="text-xs text-amber-400">Tradelink Connect FZ LLC</p></div></div>
        <h2 className="text-3xl font-bold mb-2">Admin Login</h2><p className="text-zinc-400 mb-7">Sign in with your authorized administrator account.</p>
        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block"><span className="text-sm font-semibold">Email</span><div className="mt-2 flex items-center rounded-xl border border-zinc-700 bg-zinc-950 px-3"><Mail className="w-4 h-4 text-zinc-500"/><input className="w-full bg-transparent px-3 py-3 outline-none" type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} /></div></label>
          <label className="block"><span className="text-sm font-semibold">Password</span><div className="mt-2 flex items-center rounded-xl border border-zinc-700 bg-zinc-950 px-3"><LockKeyhole className="w-4 h-4 text-zinc-500"/><input className="w-full bg-transparent px-3 py-3 outline-none" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} /></div></label>
          {error && <div role="alert" className="rounded-xl border border-red-800 bg-red-950/50 p-3 text-sm text-red-300">{error}</div>}
          <button disabled={submitting || isLoading} className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 py-3 font-bold text-zinc-950 disabled:opacity-60">{submitting ? "Signing in..." : "Sign in"}</button>
        </form>
        <a href="/" className="mt-6 block text-center text-sm text-zinc-400 hover:text-amber-400">Return to public website</a>
      </section>
    </main>
  );
}

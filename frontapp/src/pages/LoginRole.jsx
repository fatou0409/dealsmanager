import PropTypes from "prop-types";
// src/pages/LoginRole.jsx
import { useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { ROLES } from "../auth/permissions";

const TITRES = {
  [ROLES.ADMIN]: "Connexion Administrateur",
  [ROLES.BD]: "Connexion Business Developer",
  [ROLES.GUEST]: "Connexion Invité",
};
const BADGE = {
  [ROLES.ADMIN]: "ADM",
  [ROLES.BD]: "BD",
  [ROLES.GUEST]: "GST",
};

function LoginRole({ fixedRole = ROLES.GUEST }) {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // Si déjà connecté, on renvoie vers l’accueil
  if (user) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      await login({ email: form.email.trim(), password: form.password, role: fixedRole });
      navigate(from, { replace: true });
    } catch (e) {
      setErr(e.message || "Échec de connexion");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-[70vh] grid place-items-center bg-gradient-to-b from-orange-50 to-white">
      <div className="w-full max-w-sm rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
        <div className="text-center mb-4">
          <div className="mx-auto mb-2 h-10 w-10 rounded-2xl bg-orange-600 grid place-items-center text-white font-bold">
            {BADGE[fixedRole] ?? "DM"}
          </div>
          <h1 className="text-lg font-semibold">{TITRES[fixedRole] ?? "Connexion"}</h1>
          <p className="text-sm text-black/60">Accède à ton espace</p>
        </div>
        {err && (
          <div className="mb-3 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-sm text-orange-700">
            {err}
          </div>
        )}
        <form onSubmit={submit} className="space-y-3">
          <label className="block">
            <span className="block text-[11px] font-semibold tracking-wide text-black/70 uppercase">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-600"
              placeholder="ex: contact@exemple.com"
            />
          </label>
          <label className="block">
            <span className="block text-[11px] font-semibold tracking-wide text-black/70 uppercase">Mot de passe</span>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-600"
              placeholder="••••••••"
            />
          </label>
          <button
            disabled={loading}
            className="w-full rounded-xl bg-orange-600 text-white py-2 border border-orange-600 hover:bg-orange-500 disabled:opacity-60"
          >
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </form>
        <div className="mt-4 text-center text-xs text-black/60">
          {fixedRole === ROLES.ADMIN && "Rôle: Administrateur"}
          {fixedRole === ROLES.BD && "Rôle: Business Developer"}
          {fixedRole === ROLES.GUEST && "Rôle: Invité (lecture seule)"}
        </div>
      </div>
    </div>
  );
}

LoginRole.propTypes = {
  fixedRole: PropTypes.string,
};

export default LoginRole;

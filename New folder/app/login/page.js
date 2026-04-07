"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../lib/AuthContext";
import styles from "./login.module.css";

export default function LoginPage() {
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const router = useRouter();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (tab === "login") {
        const cred = await login(form.email, form.password);
        // Role-based redirect happens via home page
        router.push("/");
      } else {
        await register(form.email, form.password, form.name, form.role);
        router.push("/");
      }
    } catch (err) {
      setError(
        err.code === "auth/invalid-credential" ? "Invalid email or password." :
        err.code === "auth/email-already-in-use" ? "Email already registered." :
        err.code === "auth/weak-password" ? "Password should be at least 6 characters." :
        "Something went wrong. Try again."
      );
    }
    setLoading(false);
  };

  return (
    <div className={styles.container}>
      {/* Left panel */}
      <div className={styles.left}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>⚡</span>
          <span>GrievanceIQ</span>
        </div>
        <div className={styles.heroText}>
          <h1>Your voice,<br /><span>amplified.</span></h1>
          <p>Report campus issues with photo & video proof. Track resolution in real-time.</p>
        </div>
        <div className={styles.stats}>
          <div className={styles.stat}><strong>Fast</strong><span>Resolution</span></div>
          <div className={styles.statDiv} />
          <div className={styles.stat}><strong>Live</strong><span>Tracking</span></div>
          <div className={styles.statDiv} />
          <div className={styles.stat}><strong>Secure</strong><span>Platform</span></div>
        </div>
      </div>

      {/* Right panel */}
      <div className={styles.right}>
        <div className={styles.formCard}>
          <div className={styles.tabs}>
            <button
              className={tab === "login" ? styles.tabActive : styles.tab}
              onClick={() => { setTab("login"); setError(""); }}
            >Sign In</button>
            <button
              className={tab === "register" ? styles.tabActive : styles.tab}
              onClick={() => { setTab("register"); setError(""); }}
            >Register</button>
          </div>

          <form onSubmit={submit} className={styles.form}>
            {tab === "register" && (
              <div className={styles.field}>
                <label className="label">Full Name</label>
                <input name="name" placeholder="Ravi Kumar" value={form.name} onChange={handle} required />
              </div>
            )}
            <div className={styles.field}>
              <label className="label">Email Address</label>
              <input name="email" type="email" placeholder="you@bitdurg.ac.in" value={form.email} onChange={handle} required />
            </div>
            <div className={styles.field}>
              <label className="label">Password</label>
              <input name="password" type="password" placeholder="••••••••" value={form.password} onChange={handle} required />
            </div>
            {tab === "register" && (
              <div className={styles.field}>
                <label className="label">Register As</label>
                <select name="role" value={form.role} onChange={handle}>
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            )}

            {error && <p className="error-msg">{error}</p>}

            <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={loading}>
              {loading ? <span className="spinner" /> : tab === "login" ? "Sign In →" : "Create Account →"}
            </button>
          </form>

          <p className={styles.footer}>
            Bhilai Institute of Technology, Durg · E&TC Dept
          </p>
        </div>
      </div>
    </div>
  );
}

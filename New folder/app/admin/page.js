"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../lib/AuthContext";
import { db } from "../../lib/firebase";
import {
  collection, query, onSnapshot, orderBy, doc, updateDoc, serverTimestamp,
} from "firebase/firestore";
import Navbar from "../../components/Navbar";
import ComplaintCard from "../../components/ComplaintCard";
import styles from "./admin.module.css";

export default function AdminDashboard() {
  const { user, userData, loading } = useAuth();
  const router = useRouter();
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
    if (!loading && userData?.role === "student") router.push("/student");
  }, [user, userData, loading]);

  useEffect(() => {
    const q = query(collection(db, "complaints"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setComplaints(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setFetching(false);
    });
    return unsub;
  }, []);

  const updateStatus = async (id, newStatus) => {
    await updateDoc(doc(db, "complaints", id), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
  };

  const counts = {
    all: complaints.length,
    Pending: complaints.filter((c) => c.status === "Pending").length,
    "In Progress": complaints.filter((c) => c.status === "In Progress").length,
    Resolved: complaints.filter((c) => c.status === "Resolved").length,
    Rejected: complaints.filter((c) => c.status === "Rejected").length,
  };

  const filtered = complaints
    .filter((c) => filter === "all" || c.status === filter)
    .filter((c) =>
      search === "" ||
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.studentName?.toLowerCase().includes(search.toLowerCase()) ||
      c.category?.toLowerCase().includes(search.toLowerCase())
    );

  if (loading) return <div className={styles.center}><div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} /></div>;

  return (
    <div className={styles.page}>
      <Navbar title="Admin Dashboard" />

      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>All Complaints</h1>
            <p style={{ color: "var(--text2)", fontSize: 14 }}>Manage and resolve student grievances</p>
          </div>
        </div>

        {/* Stats */}
        <div className={styles.statsGrid}>
          {[
            { label: "Total", count: counts.all, color: "var(--accent)", icon: "📋" },
            { label: "Pending", count: counts.Pending, color: "var(--pending)", icon: "🕐" },
            { label: "In Progress", count: counts["In Progress"], color: "var(--progress)", icon: "⚙️" },
            { label: "Resolved", count: counts.Resolved, color: "var(--resolved)", icon: "✅" },
            { label: "Rejected", count: counts.Rejected, color: "var(--rejected)", icon: "❌" },
          ].map((s) => (
            <div key={s.label} className={`card ${styles.statCard}`} onClick={() => setFilter(s.label === "Total" ? "all" : s.label)}>
              <span style={{ fontSize: 24 }}>{s.icon}</span>
              <span className={styles.statCount} style={{ color: s.color }}>{s.count}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Search + Filters */}
        <div className={styles.toolbar}>
          <input
            placeholder="🔍  Search by title, student, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 360 }}
          />
          <div className={styles.filters}>
            {["all", "Pending", "In Progress", "Resolved", "Rejected"].map((f) => (
              <button
                key={f}
                className={filter === f ? styles.filterActive : styles.filter}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "All" : f}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {fetching ? (
          <div className={styles.center}><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <span style={{ fontSize: 48 }}>🗂️</span>
            <p>No complaints found</p>
          </div>
        ) : (
          <div className={styles.list}>
            {filtered.map((c, i) => (
              <div key={c.id} style={{ animationDelay: `${i * 40}ms` }} className="animate-fadeUp">
                <ComplaintCard complaint={c} isAdmin={true} onStatusChange={updateStatus} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

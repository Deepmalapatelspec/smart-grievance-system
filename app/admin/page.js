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
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [fetching, setFetching] = useState(true);

  // We can dynamically get unique categories from complaints or use a predefined list.
  // We will dynamically gather them to be safe.
  const categoriesUrl = ["all", ...new Set(complaints.map(c => c.category).filter(Boolean))];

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
    .filter((c) => categoryFilter === "all" || c.category === categoryFilter)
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
            { label: "Total", count: counts.all, color: "var(--accent)" },
            { label: "Pending", count: counts.Pending, color: "var(--pending)" },
            { label: "In Progress", count: counts["In Progress"], color: "var(--progress)" },
            { label: "Resolved", count: counts.Resolved, color: "var(--resolved)" },
            { label: "Rejected", count: counts.Rejected, color: "var(--rejected)" },
          ].map((s) => (
            <div key={s.label} className={`card ${styles.statCard}`} onClick={() => setFilter(s.label === "Total" ? "all" : s.label)}>
              <span className={styles.statCount} style={{ color: s.color }}>{s.count}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Search + Filters */}
        <div className={styles.toolbar}>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', flex: 1 }}>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              style={{ maxWidth: 360, flex: 1 }}
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="settings-select"
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}
            >
              <option value="all">All Categories</option>
              {categoriesUrl.filter(c => c !== 'all').map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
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
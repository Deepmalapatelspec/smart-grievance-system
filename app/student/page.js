"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../lib/AuthContext";
import { db } from "../../lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import Navbar from "../../components/Navbar";
import ComplaintCard from "../../components/ComplaintCard";
import styles from "./student.module.css";

export default function StudentDashboard() {
  const { user, userData, loading } = useAuth();
  const router = useRouter();
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState("all");
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
    if (!loading && userData?.role === "admin") router.push("/admin");
  }, [user, userData, loading]);

  useEffect(() => {
    if (!user) return;

    // Removed orderBy to prevent the Firebase composite index error
    const q = query(
      collection(db, "complaints"),
      where("studentId", "==", user.uid)
    );

    const unsub = onSnapshot(q, (snap) => {
      let docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      // Sort manually in the client
      docs.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));

      setComplaints(docs);
      setFetching(false);
    });
    return unsub;
  }, [user]);

  const filtered = filter === "all" ? complaints : complaints.filter((c) => c.status === filter);

  const counts = {
    all: complaints.length,
    Pending: complaints.filter((c) => c.status === "Pending").length,
    "In Progress": complaints.filter((c) => c.status === "In Progress").length,
    Resolved: complaints.filter((c) => c.status === "Resolved").length,
  };

  if (loading) return <div className={styles.center}><div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} /></div>;

  return (
    <div className={styles.page}>
      <Navbar title="Student Dashboard" />

      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h1 className={styles.greeting}>Hello, {userData?.name?.split(" ")[0]}</h1>
            <p style={{ color: "var(--text2)", fontSize: 14 }}>Track and manage your campus complaints</p>
          </div>
          <button className="btn-primary" onClick={() => router.push("/student/new")}>
            + New Complaint
          </button>
        </div>

        {/* Stats */}
        <div className={styles.statsGrid}>
          {[
            { label: "Total", count: counts.all, color: "var(--accent)" },
            { label: "Pending", count: counts.Pending, color: "var(--pending)" },
            { label: "In Progress", count: counts["In Progress"], color: "var(--progress)" },
            { label: "Resolved", count: counts.Resolved, color: "var(--resolved)" },
          ].map((s) => (
            <div key={s.label} className={`card ${styles.statCard}`}>
              <span className={styles.statCount} style={{ color: s.color }}>{s.count}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className={styles.filters}>
          {["all", "Pending", "In Progress", "Resolved"].map((f) => (
            <button
              key={f}
              className={filter === f ? styles.filterActive : styles.filter}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : f}
              <span className={styles.filterCount}>{counts[f] ?? counts.all}</span>
            </button>
          ))}
        </div>

        {/* Complaints list */}
        {fetching ? (
          <div className={styles.center}><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <p>No complaints found</p>
            <button className="btn-primary" onClick={() => router.push("/student/new")}>Submit your first complaint</button>
          </div>
        ) : (
          <div className={styles.list}>
            {filtered.map((c, i) => (
              <div key={c.id} style={{ animationDelay: `${i * 60}ms` }} className="animate-fadeUp">
                <ComplaintCard complaint={c} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
"use client";
import { useState } from "react";
import styles from "./ComplaintCard.module.css";

const STATUS_MAP = {
  Pending: "badge-pending",
  "In Progress": "badge-progress",
  Resolved: "badge-resolved",
  Rejected: "badge-rejected",
};

const STATUS_ICONS = {
  Pending: "🕐",
  "In Progress": "⚙️",
  Resolved: "✅",
  Rejected: "❌",
};

export default function ComplaintCard({ complaint, isAdmin, onStatusChange }) {
  const [expanded, setExpanded] = useState(false);
  const [updating, setUpdating] = useState(false);

  const date = complaint.createdAt?.toDate
    ? complaint.createdAt.toDate().toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric",
      })
    : "—";

  const handleStatus = async (newStatus) => {
    setUpdating(true);
    await onStatusChange(complaint.id, newStatus);
    setUpdating(false);
  };

  return (
    <div className={`card ${styles.card}`}>
      <div className={styles.top} onClick={() => setExpanded(!expanded)}>
        <div className={styles.left}>
          <div className={styles.categoryTag}>{complaint.category || "General"}</div>
          <h3 className={styles.title}>{complaint.title}</h3>
          <div className={styles.meta}>
            <span>📍 {complaint.location}</span>
            <span>·</span>
            <span>📅 {date}</span>
            {isAdmin && <><span>·</span><span>👤 {complaint.studentName}</span></>}
          </div>
        </div>
        <div className={styles.right}>
          <span className={`badge ${STATUS_MAP[complaint.status] || "badge-pending"}`}>
            {STATUS_ICONS[complaint.status]} {complaint.status}
          </span>
          <span className={styles.chevron}>{expanded ? "▲" : "▼"}</span>
        </div>
      </div>

      {expanded && (
        <div className={styles.expanded}>
          <div className={styles.divider} />

          <p className={styles.description}>{complaint.description}</p>

          {/* Media */}
          {complaint.mediaURLs?.length > 0 && (
            <div className={styles.mediaGrid}>
              {complaint.mediaURLs.map((url, i) => (
                url.includes(".mp4") || url.includes("video") ? (
                  <video key={i} src={url} controls className={styles.media} />
                ) : (
                  <a key={i} href={url} target="_blank" rel="noreferrer">
                    <img src={url} alt="evidence" className={styles.media} />
                  </a>
                )
              ))}
            </div>
          )}

          {/* Admin response */}
          {complaint.adminResponse && (
            <div className={styles.adminResponse}>
              <span className={styles.responseLabel}>Admin Response</span>
              <p>{complaint.adminResponse}</p>
            </div>
          )}

          {/* Admin controls */}
          {isAdmin && (
            <div className={styles.adminControls}>
              <span className={styles.responseLabel}>Update Status</span>
              <div className={styles.statusBtns}>
                {["Pending", "In Progress", "Resolved", "Rejected"].map((s) => (
                  <button
                    key={s}
                    className={complaint.status === s ? styles.statusBtnActive : styles.statusBtn}
                    onClick={() => handleStatus(s)}
                    disabled={updating || complaint.status === s}
                  >
                    {STATUS_ICONS[s]} {s}
                  </button>
                ))}
              </div>
              {updating && <p style={{ color: "var(--text2)", fontSize: 13 }}>Updating...</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

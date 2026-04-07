"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../lib/AuthContext";
import { db, storage } from "../../../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import Navbar from "../../../components/Navbar";
import styles from "./new.module.css";

const CATEGORIES = [
  "Classroom Infrastructure",
  "Washroom / Hygiene",
  "Electrical / Lighting",
  "Water Supply",
  "Canteen / Food",
  "Library",
  "Hostel",
  "Sports Facility",
  "Wi-Fi / Internet",
  "Other",
];

export default function NewComplaint() {
  const { user, userData } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ title: "", description: "", category: "", location: "" });
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [error, setError] = useState("");

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files).slice(0, 3);
    setFiles(selected);
    setPreviews(selected.map((f) => URL.createObjectURL(f)));
  };

  const uploadFile = (file) => {
    return new Promise((resolve, reject) => {
      const fileRef = ref(storage, `complaints/${user.uid}/${Date.now()}_${file.name}`);
      const task = uploadBytesResumable(fileRef, file);
      task.on(
        "state_changed",
        (snap) => setProgress((snap.bytesTransferred / snap.totalBytes) * 100),
        reject,
        async () => resolve(await getDownloadURL(task.snapshot.ref))
      );
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.category) { setError("Please select a category."); return; }
    setUploading(true);
    try {
      const mediaURLs = await Promise.all(files.map(uploadFile));
      await addDoc(collection(db, "complaints"), {
        ...form,
        mediaURLs,
        studentId: user.uid,
        studentName: userData?.name || "Unknown",
        studentEmail: userData?.email || user.email,
        isAnonymous,
        status: "Pending",
        adminResponse: "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      router.push("/student");
    } catch (err) {
      console.error(err);
      setError("Failed to submit. Please try again.");
    }
    setUploading(false);
  };

  return (
    <div className={styles.page}>
      <Navbar title="New Complaint" />
      <div className={styles.container}>
        <div className={styles.backRow}>
          <button className="btn-ghost" onClick={() => router.back()} style={{ padding: "8px 16px", fontSize: 13 }}>
            ← Back
          </button>
        </div>

        <div className={styles.formCard + " card"}>
          <h2 className={styles.formTitle}>Submit a Complaint</h2>
          <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 32 }}>
            Describe the issue clearly. Add photos or videos as proof.
          </p>

          <form onSubmit={submit} className={styles.form}>
            <div className={styles.grid2}>
              <div>
                <label className="label">Category *</label>
                <select name="category" value={form.category} onChange={handle} required>
                  <option value="">Select category...</option>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Location / Area *</label>
                <input name="location" value={form.location} onChange={handle} required />
              </div>
            </div>

            <div>
              <label className="label">Complaint Title *</label>
              <input name="title" value={form.title} onChange={handle} required maxLength={100} />
            </div>

            <div>
              <label className="label">Description *</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handle}
                required
                rows={5}
                style={{ resize: "vertical" }}
              />
            </div>

            <div>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                Submit Anonymously (Hide my identity from admins)
              </label>
            </div>

            {/* Media Upload */}
            <div>
              <label className="label">Photo / Video Evidence (optional, max 3)</label>
              <label className={styles.uploadBox}>
                <input type="file" accept="image/*,video/*" multiple onChange={handleFiles} style={{ display: "none" }} />
                <span>Click to attach files or drag & drop</span>
                <span style={{ fontSize: 12, color: "var(--text2)" }}>Images and videos supported</span>
              </label>
              {previews.length > 0 && (
                <div className={styles.previews}>
                  {previews.map((p, i) => (
                    <div key={i} className={styles.preview}>
                      {files[i]?.type.startsWith("video") ? (
                        <video src={p} className={styles.previewMedia} />
                      ) : (
                        <img src={p} alt="" className={styles.previewMedia} />
                      )}
                      <span className={styles.previewName}>{files[i]?.name}</span>
                    </div>
                  ))}
                </div>
              )}
              {uploading && progress > 0 && progress < 100 && (
                <div className={styles.progressBar}>
                  <div className={styles.progressFill} style={{ width: `${progress}%` }} />
                </div>
              )}
            </div>

            {error && <p className="error-msg">{error}</p>}

            <div className={styles.actions}>
              <button type="button" className="btn-ghost" onClick={() => router.back()}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={uploading}>
                {uploading ? <><span className="spinner" /> Submitting...</> : "Submit Complaint →"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
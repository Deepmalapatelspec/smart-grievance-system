# ⚡ GrievanceIQ — Smart Grievance Redressal System
**Bhilai Institute of Technology, Durg | E&TC Department**

A web platform for students to report campus infrastructure issues with photo/video proof, and for admins to track and resolve them in real-time.

---

## 🗂️ Project Structure

```
grievance-system/
├── app/
│   ├── layout.js           ← Root layout (wraps AuthProvider)
│   ├── page.js             ← Home (redirects based on role)
│   ├── globals.css         ← Global styles & design tokens
│   ├── login/
│   │   ├── page.js         ← Login & Register page
│   │   └── login.module.css
│   ├── student/
│   │   ├── page.js         ← Student dashboard
│   │   ├── student.module.css
│   │   └── new/
│   │       ├── page.js     ← Submit new complaint
│   │       └── new.module.css
│   └── admin/
│       ├── page.js         ← Admin dashboard
│       └── admin.module.css
├── components/
│   ├── Navbar.js           ← Top navigation bar
│   ├── Navbar.module.css
│   ├── ComplaintCard.js    ← Expandable complaint card (student + admin view)
│   └── ComplaintCard.module.css
├── lib/
│   ├── firebase.js         ← Firebase app init (auth, db, storage)
│   └── AuthContext.js      ← Auth state, login, register, logout
├── firestore.rules         ← Firestore security rules
├── storage.rules           ← Firebase Storage security rules
├── .env.local.example      ← Environment variable template
├── next.config.js
└── package.json
```

---

## 🚀 Setup Instructions

### Step 1 — Create Firebase Project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **"Add project"** → name it `grievance-iq` → Continue
3. Disable Google Analytics (not needed) → **Create project**

### Step 2 — Enable Firebase Services

**Authentication:**
1. Left sidebar → **Authentication** → Get Started
2. Sign-in method → **Email/Password** → Enable → Save

**Firestore Database:**
1. Left sidebar → **Firestore Database** → Create database
2. Choose **"Start in test mode"** (we'll add rules later)
3. Select a region (e.g., `asia-south1` for India) → Done

**Storage:**
1. Left sidebar → **Storage** → Get Started
2. Start in **test mode** → Next → Done

### Step 3 — Get Firebase Config

1. Project Settings (gear icon) → **Your apps** → Web app (`</>`)
2. Register app name: `grievance-iq-web` → Register
3. Copy the `firebaseConfig` object values

### Step 4 — Setup the Project Locally

```bash
# 1. Install dependencies
npm install

# 2. Create your .env.local file
cp .env.local.example .env.local

# 3. Edit .env.local and paste your Firebase values
# Open .env.local in VS Code and fill in all 6 values

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Step 5 — Apply Security Rules

In Firebase Console:

**Firestore Rules:**
1. Firestore → **Rules** tab
2. Replace everything with the contents of `firestore.rules`
3. Click **Publish**

**Storage Rules:**
1. Storage → **Rules** tab
2. Replace with contents of `storage.rules`
3. Click **Publish**

---

## 👥 How to Use

### As a Student
1. Register with your college email, select **Student** role
2. Submit complaints with title, category, location, description
3. Attach photos/videos as proof (up to 3 files)
4. Track complaint status: **Pending → In Progress → Resolved**

### As an Admin
1. Register with **Admin** role (or manually set `role: "admin"` in Firestore)
2. View all complaints from all students
3. Click any complaint to expand and see full details + media
4. Update status to: Pending / In Progress / Resolved / Rejected
5. Use search and filters to manage efficiently

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) |
| Styling | CSS Modules + Google Fonts |
| Auth | Firebase Authentication |
| Database | Cloud Firestore (real-time) |
| File Storage | Firebase Storage |
| Hosting | Firebase Hosting (free) |

---

## 🌐 Deploy to Firebase Hosting (Free)

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize hosting
firebase init hosting
# → Use existing project → select grievance-iq
# → Public directory: out
# → Single page app: Yes

# Build the app
npm run build

# Deploy
firebase deploy --only hosting
```

---

## 📋 Firestore Data Structure

**`users` collection:**
```
{
  name: "Chhatrapal Sahu",
  email: "chhatrapal@bitdurg.ac.in",
  role: "student" | "admin",
  createdAt: ISO string
}
```

**`complaints` collection:**
```
{
  title: "Broken bench in Room 204",
  description: "...",
  category: "Classroom Infrastructure",
  location: "Block B, Room 204",
  mediaURLs: ["https://..."],
  studentId: "uid123",
  studentName: "Chhatrapal Sahu",
  studentEmail: "chhatrapal@bitdurg.ac.in",
  status: "Pending" | "In Progress" | "Resolved" | "Rejected",
  adminResponse: "",
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

---

## ✅ Features Checklist

- [x] Student login & registration
- [x] Role-based routing (student vs admin)
- [x] Submit complaint with category, location, description
- [x] Photo & video upload (up to 3 files, max 50MB each)
- [x] Real-time status tracking
- [x] Admin dashboard with all complaints
- [x] Admin can update complaint status
- [x] Search complaints by title, student, category
- [x] Filter by status
- [x] Statistics dashboard
- [x] Firestore security rules
- [x] Responsive design (mobile-friendly)

---

## 🔮 Future Enhancements (v2)

- Email notifications when status changes
- Admin can add written response to complaints
- Analytics charts (complaints by category, resolution time)
- Push notifications
- Export complaints to PDF/Excel

---

*Built for BIT Durg — E&TC Department Final Year Project*

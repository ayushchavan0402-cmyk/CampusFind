<div align="center">

# 🎒 CampusFind

### The college lost & found portal where **ownership is verified, not assumed**

*Reporting is easy. Claiming is verified. Every handover is on record.*

**Node.js** · **Express 5** · **MongoDB** · **Vanilla JS** · **Strict CSP**

</div>

---

## 💡 The Problem

Most campus lost & found systems are a public notice board. Anyone can read *"brown leather wallet with a small logo"* and claim it. Finders have no reason to report, and when cash is involved, nobody can prove what was originally inside.

## ✨ The Idea

CampusFind treats lost & found as a **verification and accountability problem**, not a listing problem.

| Traditional board | CampusFind |
|---|---|
| Full description is public | Only generic details are public. Real identifying details are **admin-only** |
| Anyone can claim | Claims need blind answers, optional proof, and **admin Q&A** |
| Finder and owner contact directly | **Admin is the only go-between.** Identities stay hidden |
| "Trust me, it was 5000" | Lost-report details are **timestamped before** the item is found |
| Items vanish quietly | Every report is tied to a **PRN**, with receipts and an **audit log** |
| No reason to report | Non-cash **rewards, badges and certificates** |

---

## 🔄 How It Works

| Step | Who | What happens |
|---|---|---|
| 1 | **Owner** | Reports the lost item. Optional private details (cash, cards inside) are timestamped at submission |
| 2 | **Finder** | Reports the found item with a public description and private hidden details |
| 3 | **Finder** | Deposits the item at the Admin office within 24 hours |
| 4 | **Admin** | Counts and confirms receipt, and issues a receipt token (for example `CF-2026-00123`) |
| 5 | **Owner** | Clicks **This is mine** and fills a blind claim form without seeing the finder's details |
| 6 | **Admin** | Compares the claim with the hidden details and the item, and asks private questions |
| 7 | **Admin** | Approves or rejects the claim with a note |
| 8 | **Owner** | Collects the item at the office with a college ID |
| 9 | **Admin** | Records the handover and marks the item **Returned** |
| 10 | **Finder** | Earns reward points after a clean return |

### Item status lifecycle

| Status | Meaning | Moves to |
|---|---|---|
| `reported_awaiting_dropoff` | Found report submitted, item not yet at the office | `received_by_admin` or `overdue` |
| `overdue` | 24-hour drop-off deadline missed | `received_by_admin` |
| `received_by_admin` | Admin confirmed physical receipt | `claim_pending` or `archived` |
| `claim_pending` | A student has submitted a claim | `claim_approved_awaiting_pickup` or back to `received_by_admin` |
| `claim_approved_awaiting_pickup` | Admin approved the claim | `returned` or `disputed` |
| `returned` | Handover recorded | Final |
| `disputed` | Owner disputes the amount at handover | Admin discrepancy case |
| `archived` | No approved claim after 30 days | Final |

---

## 🚀 Key Features

### 🔐 Verified ownership
- **Public vs private data split.** Hidden details never leave the admin API
- **Blind claim form.** Claimants state contents and cash without seeing what the finder declared
- **Private Q&A thread** per claim, so the admin can ask things only the real owner knows
- **Blurred public photos** for sensitive categories (wallet, ID card, phone, documents)

### 💰 Cash & valuables accountability
- Finder **declares** cash found, whether the bag was opened, and signs an honesty declaration
- Owner can record **approx. cash and cards** on the lost report, timestamped and immutable
- Admin **counts at drop-off** with the finder present and records the item condition (sealed, opened, damaged)
- Automatic **mismatch flags** (declared vs counted vs claimed). Flags are for review, never an automatic accusation
- **Discrepancy cases** with notes, evidence and finder explanation, plus a printable incident report

### 🛡️ Admin control panel
- Dashboard stats: awaiting drop-off, overdue, received, pending claims, returned this month
- Confirm receipt with sequential tokens like `CF-2026-00123`
- Match suggestions by category, location and date window
- Ban or unban users, reset passwords, merge duplicates, archive items
- **Append-only audit log** of every admin action

### 🏅 Finder motivation
- Reward points after a **clean return**, a Good Samaritan badge and a leaderboard
- Printable appreciation certificate
- `trustScore` that reflects confirmed misconduct
- Rewards are non-cash on purpose

### 🔔 Smart automation
- `node-cron` reminders for 24-hour drop-off deadlines and overdue flags
- Auto-archive after 30 days with no approved claim
- In-app notifications for claim updates, admin questions and returns

---

## 🧱 Security by Design

| Layer | What is in place |
|---|---|
| **Content Security Policy** | Strict `script-src 'self'`. No inline scripts or inline handlers |
| **Auth** | PRN login, `bcryptjs` hashing, forced password change on first login |
| **RBAC** | Lowercase roles (`student`, `admin`) with backend `requireRole('admin')` guards |
| **Rate limiting** | `express-rate-limit` on auth and upload routes, plus per-user daily report caps |
| **Uploads** | JPG/PNG/WEBP only, max 5 MB, validated on the server |
| **Data exposure** | Passwords, hidden details and other users' PRNs never returned to students |
| **Admin accounts** | Created only by seed script, never through public registration |
| **Accountability** | Append-only audit log with old and new values |

---

## 🏗️ Tech Stack

| Area | Technology |
|---|---|
| Runtime | Node.js |
| Server | Express 5 |
| Database | MongoDB with Mongoose 9 |
| Frontend | HTML, CSS, Vanilla JavaScript (dark theme, single port) |
| Security | Helmet CSP, bcryptjs, express-rate-limit |
| Scheduling | node-cron |

---

## ⚙️ Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

```bash
git clone https://github.com/ayushchavan0402-cmyk/CampusFind.git
cd CampusFind
npm install
```

### Environment

Copy `.env.example` to `.env` and fill in your values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/campusfind
JWT_SECRET=change_this_secret
ADMIN_PRN=your_admin_prn
ADMIN_PASSWORD=choose_a_strong_password

# Optional locally, required on Render for persistent image uploads
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Seed and run

```bash
node scripts/seedStudents.js   # sample students
node scripts/seedAdmin.js      # admin account from .env
npm start
```

Open **http://localhost:5000/login.html**

> Adjust script names to match your project if they differ.

---

## 🧪 Try the Full Flow

Use one admin, one finder and one owner account:

1. **Owner** files a lost report with ₹5000 recorded as private details
2. **Finder** reports the wallet with ₹2500 declared
3. **Admin** counts ₹2500 at drop-off and issues a receipt token
4. **Owner** claims the item, entering the amount blind
5. **Admin** sees mismatch flags, asks a private question and opens a discrepancy case
6. **Admin** resolves the case, approves the claim and records the handover
7. **Finder** receives reward points only if the return is clean

---

## 📄 Pages

| Page | Purpose |
|---|---|
| `login.html` | PRN sign in |
| `change-password.html` | Forced password change on first login |
| `dashboard.html` | Student workspace: reports, claims, notifications |
| `lost.html` | Report a lost item |
| `found.html` | Report a found item with private details |
| `search.html` | Browse and filter items |
| `admin.html` | Admin control panel |

---

## ⚠️ Honest Limitations

- Software cannot stop a careful person from taking cash **before** reporting. CampusFind creates a paper trail, flags mismatches and makes dishonesty traceable.
- Physical safeguards are recommended: numbered tamper-evident envelopes and CCTV at the admin desk.
- The default student password is for demos. Students must change it on first login.

## 🗺️ Roadmap

- [ ] Email / SMS notifications
- [ ] Image-similarity auto-matching
- [ ] QR-coded receipt tokens
- [ ] Admin analytics and monthly reports
- [ ] Multi-campus support

---

## 👤 Author

**Ayush Chavan**
GitHub: [@ayushchavan0402-cmyk](https://github.com/ayushchavan0402-cmyk)

---

<div align="center">

⭐ If you like this project, give it a star!

</div>

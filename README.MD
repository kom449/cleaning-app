# Cleaning System – Semester Case

## Stack
- Node.js + Express (MVC-ish struktur)
- Prisma ORM
- MySQL/MariaDB (XAMPP)
- EJS views
- Multer (image upload)
- Nodemailer (SMTP test / fallback)

## Setup
1) npm install
2) cp .env.example .env (eller copy på Windows)
3) Opret DB: cleaning_app
4) npx prisma migrate dev
5) node src/seed.js
6) npm run dev

## Demo users
- Admin: admin@demo.local / Admin123!
- Worker: worker@demo.local / Worker123!

## Key features
- Login + roles (ADMIN/WORKER)
- Worker redirect til ny registrering efter login
- Opret rengøring → engangslink (expires + usedAt)
- Public view via token uden login (one-time)
- Upload billeder til record

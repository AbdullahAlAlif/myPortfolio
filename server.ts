import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { Resend } from "resend";
import dotenv from "dotenv";
import fs from "fs/promises";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { getAuth, signInAnonymously } from "firebase/auth";

dotenv.config();

const isCJS = typeof __filename !== "undefined" && typeof __dirname !== "undefined";
const PROJECT_ROOT = isCJS ? path.join(__dirname, "..") : path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(PROJECT_ROOT, "db.json");
const CONFIG_PATH = path.join(PROJECT_ROOT, "firebase-applet-config.json");

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Initial Data
const DEFAULT_DATA = {
  about: {
    bio: "I am a final year Computer Science student with a passion for creative problem solving. My journey began with a simple 'Hello World' and evolved into building full-stack applications and exploring the frontiers of AI.",
    imageUrl: "https://picsum.photos/seed/dev/400/400",
    badges: ["Python", "JS", "React", "Node", "Django", "AI", "ML", "Deep Learning", "Data Analysis"],
    socialLinks: [
      { platform: "Github", url: "https://github.com" },
      { platform: "LinkedIn", url: "https://linkedin.com" },
      { platform: "Twitter", url: "https://twitter.com" }
    ],
    cvUrl: ""
  },
  skills: [
    { id: "1", year: "2021", title: "The Beginning", desc: "Started my CS degree and fell in love with Python and data structures." },
    { id: "2", year: "2022", title: "Frontend Era", desc: "Mastered React and CSS. Started building my first user-centric applications." },
    { id: "3", year: "2023", title: "Full-Stack & Three.js", desc: "Explored backend technologies and the world of 3D web development." },
  ],
  projects: [
    { id: "1", title: "AI Sorter", githubUrl: "https://github.com", img: "https://picsum.photos/seed/ai/800/400", span: "md:col-span-2" },
    { id: "2", title: "Crypto Dashboard", githubUrl: "https://github.com", img: "https://picsum.photos/seed/crypto/400/400", span: "md:col-span-1" },
  ]
};

let db: any = null;

async function initFirebase() {
  try {
    let firebaseConfig: any = null;
    
    // First, try loading from environment variables for deployment environments
    if (process.env.FIREBASE_API_KEY) {
      firebaseConfig = {
        apiKey: process.env.FIREBASE_API_KEY,
        authDomain: process.env.FIREBASE_AUTH_DOMAIN,
        projectId: process.env.FIREBASE_PROJECT_ID,
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.FIREBASE_APP_ID,
        firestoreDatabaseId: process.env.FIREBASE_DATABASE_ID
      };
      console.log("[Firebase] Initializing from environment variables.");
    } else {
      // Fallback to local config file
      try {
        console.log("[Firebase] Attempting to read config from:", CONFIG_PATH);
        const configData = await fs.readFile(CONFIG_PATH, "utf-8");
        firebaseConfig = JSON.parse(configData);
        console.log("[Firebase] Initializing from local config file.");
      } catch (fileErr) {
        throw new Error("No Firebase environment variables found and firebase-applet-config.json is missing.");
      }
    }
    
    const app = initializeApp({
      apiKey: firebaseConfig.apiKey,
      authDomain: firebaseConfig.authDomain,
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
      messagingSenderId: firebaseConfig.messagingSenderId,
      appId: firebaseConfig.appId,
    });
    
    if (firebaseConfig.firestoreDatabaseId) {
      db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    } else {
      db = getFirestore(app);
    }
    console.log("[Firebase] Firestore initialized successfully with DB ID:", firebaseConfig.firestoreDatabaseId || "(default)");

    // Sign in anonymously to authenticate requests and bypass unauthenticated permission blocks
    try {
      const auth = getAuth(app);
      await signInAnonymously(auth);
      console.log("[Firebase] Signed in anonymously successfully to authenticate backend client!");
    } catch (authErr: any) {
      console.warn("[Firebase WARNING] Could not sign in anonymously:", authErr.message);
    }
  } catch (err: any) {
    console.warn("[Firebase WARNING] Could not initialize Firestore. Using db.json fallback:", err.message);
  }
}

async function ensureDb() {
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(DEFAULT_DATA, null, 2));
  }
}

async function readDb() {
  if (!db) {
    const data = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(data);
  }
  
  try {
    const docRef = doc(db, "portfolio", "main");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      console.log("[Firebase] Document does not exist in Firestore. Seeding default data...");
      let initialData = DEFAULT_DATA;
      try {
        const fileData = await fs.readFile(DB_PATH, "utf-8");
        initialData = JSON.parse(fileData);
      } catch (err) {}
      await setDoc(docRef, initialData);
      return initialData;
    }
  } catch (err: any) {
    console.error("[Firebase Error] Failed to read from Firestore. Reading db.json fallback:", err.message);
    const data = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(data);
  }
}

async function writeDb(data: any) {
  // Always update local file as a background backup layer
  try {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
  } catch (err: any) {
    console.error("[Local Backup] Failed to write db.json backup:", err.message);
  }

  if (!db) return;

  try {
    const docRef = doc(db, "portfolio", "main");
    await setDoc(docRef, data);
    console.log("[Firebase] Document updated in Firestore.");
  } catch (err: any) {
    console.error("[Firebase Error] Failed to write to Firestore:", err.message);
  }
}

async function startServer() {
  await ensureDb();
  await initFirebase();
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const otpStore = new Map<string, { otp: string; expires: number }>();

  // Global Logger
  app.use("/api", (req, res, next) => {
    console.log(`[API] ${req.method} ${req.url}`);
    next();
  });

  // Health check with logs
  const logs: string[] = [];
  const log = (msg: string) => {
    const s = `[${new Date().toISOString()}] ${msg}`;
    console.log(s);
    logs.push(s);
    if (logs.length > 50) logs.shift();
  };

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", logs: logs.slice(-20) });
  });

  // Portfolio Data API (Public)
  app.get("/api/portfolio", async (req, res) => {
    try {
      const data = await readDb();
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: "DB Error" });
    }
  });

  // Admin Routes (Should be protected in real app, simplified for demo)
  app.post("/api/admin/update-about", async (req, res) => {
    const data = await readDb();
    data.about = { ...data.about, ...req.body };
    await writeDb(data);
    res.json({ success: true, data: data.about });
  });

  app.post("/api/admin/skills", async (req, res) => {
    const data = await readDb();
    const newSkill = { id: Date.now().toString(), ...req.body };
    data.skills.push(newSkill);
    await writeDb(data);
    res.json(newSkill);
  });

  app.delete("/api/admin/skills/:id", async (req, res) => {
    const data = await readDb();
    data.skills = data.skills.filter((s: any) => s.id !== req.params.id);
    await writeDb(data);
    res.json({ success: true });
  });

  app.post("/api/admin/projects", async (req, res) => {
    const data = await readDb();
    const newProj = { id: Date.now().toString(), ...req.body };
    data.projects.push(newProj);
    await writeDb(data);
    res.json(newProj);
  });

  app.delete("/api/admin/projects/:id", async (req, res) => {
    const data = await readDb();
    data.projects = data.projects.filter((p: any) => p.id !== req.params.id);
    await writeDb(data);
    res.json({ success: true });
  });

  // Contact API
  app.post("/api/contact", async (req, res) => {
    const { email, message } = req.body;
    const adminEmail = (process.env.ADMIN_EMAIL || "alif126426@gmail.com").replace(/^["']|["']$/g, '').trim();
    
    log(`[Contact] RELAY INITIATED: From: ${email} -> To: ${adminEmail}`);

    if (resend) {
      if (adminEmail === "alif126426@gmail.com" && !process.env.ADMIN_EMAIL) {
        log(`[Contact WARNING] Using fallback ADMIN_EMAIL (alif126426@gmail.com). If this is not your email, set ADMIN_EMAIL in settings.`);
      }
      try {
        log(`[Resend] Dispatching to ${adminEmail}...`);
        const { data, error } = await resend.emails.send({
          from: "Portfolio Feedback <onboarding@resend.dev>",
          to: [adminEmail],
          replyTo: email, 
          subject: `New Message from ${email}`,
          html: `<div style="font-family: sans-serif; line-height: 1.6; color: #111; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #eee; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
            <div style="background: #3b82f6; color: white; padding: 20px; border-radius: 12px 12px 0 0; text-align: center;">
              <h1 style="margin: 0; font-size: 18px; text-transform: uppercase; letter-spacing: 2px;">Portfolio Submission</h1>
            </div>
            <div style="padding: 30px; background: #fff;">
              <p style="color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Sender Details</p>
              <p style="font-weight: bold; font-size: 16px; margin: 0;">${email}</p>
              
              <div style="height: 1px; background: #eee; margin: 25px 0;"></div>
              
              <p style="color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;">Message Briefing</p>
              <div style="background: #f8fafc; padding: 20px; border-radius: 12px; border-left: 4px solid #3b82f6; white-space: pre-wrap; font-size: 15px; color: #334155;">
                ${message}
              </div>
            </div>
            <div style="padding: 20px; border-top: 1px solid #eee; text-align: center;">
              <p style="font-size: 10px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Relayed securely via Resend Infrastructure</p>
            </div>
          </div>`
        });
        
        if (error) {
          log(`[Resend Error]: ${JSON.stringify(error)}`);
          if (error.message?.toLowerCase().includes("testing") || error.message?.toLowerCase().includes("verify")) {
            log(`[CRITICAL] RESEND TRIAL LIMIT: You can ONLY send to the email you registered with.`);
          }
          return res.status(400).json({ success: false, error: error.message });
        } else {
          log(`[Resend Success]: Notification Relay Sent. ID: ${data?.id}`);
          log(`[TIP]: If you don't see the email in your inbox, check your Gmail SPAM or PROMOTIONS folder!`);
          return res.json({ success: true });
        }
      } catch (err: any) {
        log(`[Resend Fatal]: ${err.message}`);
        return res.status(500).json({ success: false, error: "Relay failed due to network error." });
      }
    } else {
      log(`[Contact] Failed: RESEND_API_KEY environment variable is not defined.`);
      return res.status(500).json({ success: false, error: "System mailer is offline. Contact administrator." });
    }
  });

  // Access Routes
  app.post("/api/access/otp", async (req, res) => {
    try {
      const { email } = req.body;
      const input = (email || "").trim().toLowerCase();
      
      const envAdmin = (process.env.ADMIN_EMAIL || "").replace(/^["']|["']$/g, '').trim().toLowerCase();
      const admins = [envAdmin, "alif126426@gmail.com", "mahm150270@gmail.com"].filter(e => e.length > 0);
      
      log(`OTP Request for: "${input}". Known Admins: ${admins.join(", ")}`);

      if (!input || !admins.includes(input)) {
        log(`DENIED: Email "${input}" not in admin list.`);
        return res.status(401).json({ error: "Access denied. Use your admin email." });
      }

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      otpStore.set(input, { otp, expires: Date.now() + 10 * 60 * 1000 });
      log(`STORED: OTP for "${input}" is "${otp}". Store size: ${otpStore.size}`);

      if (resend) {
        try {
          const { data, error } = await resend.emails.send({
            from: "Portfolio Admin <onboarding@resend.dev>",
            to: input,
            subject: "Your Access Code",
            html: `<div style="font-family: sans-serif; padding: 40px; text-align: center; background: #f9f9f9; border-radius: 20px;">
              <h2 style="color: #333; margin-bottom: 20px;">Portfolio Access Code</h2>
              <div style="font-size: 42px; font-weight: 900; color: #3b82f6; letter-spacing: 8px; background: white; padding: 20px; border-radius: 12px; display: inline-block; border: 1px solid #eee;">
                ${otp}
              </div>
              <p style="color: #666; margin-top: 20px;">Enter this code to access your admin dashboard.<br/>It will expire in 10 minutes.</p>
            </div>`
          });

          if (error) {
            log(`[Resend OTP ERROR]: ${JSON.stringify(error)}`);
            return res.json({ message: "Service issue. Using Dev Mode.", otp: process.env.NODE_ENV !== 'production' ? otp : null });
          }

          log(`RESEND: Sent code to ${input} (ID: ${data?.id})`);
          return res.json({ message: "Code sent to email.", otp: process.env.NODE_ENV !== 'production' ? otp : null });
        } catch (err: any) {
          log(`RESEND EXCEPTION: ${err.message}`);
          return res.json({ message: "Network issues. Code generated in logs.", otp: process.env.NODE_ENV !== 'production' ? otp : null });
        }
      } 
      log(`DEV MODE: Use code "${otp}" for ${input}`);
      return res.json({ message: "Dev Mode: Check logs for code.", otp: process.env.NODE_ENV !== 'production' ? otp : null });
    } catch (err: any) {
      log(`CRITICAL ERROR in /api/access/otp: ${err.message}`);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/access/verify", async (req, res) => {
    try {
      const { email, otp } = req.body;
      const inputEmail = (email || "").trim().toLowerCase();
      const inputOtp = (otp || "").trim();
      
      log(`VERIFY: Attempt for "${inputEmail}" with code "${inputOtp}"`);
      
      const stored = otpStore.get(inputEmail);
      
      if (!stored) {
        log(`VERIFY FAIL: No OTP found for "${inputEmail}". Current keys: ${Array.from(otpStore.keys()).join(", ")}`);
        return res.status(401).json({ error: "No active code found. Please request a new one." });
      }

      if (stored.expires < Date.now()) {
        log(`VERIFY FAIL: OTP for "${inputEmail}" expired.`);
        otpStore.delete(inputEmail);
        return res.status(401).json({ error: "Code expired. Please request a new one." });
      }

      if (stored.otp === inputOtp) {
        log(`VERIFY SUCCESS: "${inputEmail}" logged in.`);
        otpStore.delete(inputEmail);
        res.json({ success: true });
      } else {
        log(`VERIFY FAIL: Incorrect code for "${inputEmail}". Expected "${stored.otp}", got "${inputOtp}"`);
        res.status(401).json({ error: "Invalid code. Please check your email again." });
      }
    } catch (err: any) {
      log(`CRITICAL ERROR in /api/access/verify: ${err.message}`);
      res.status(500).json({ error: "Server Error" });
    }
  });

  // Vite / Static Middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Global Error Handler
  app.use((err: any, req: any, res: any, next: any) => {
    console.error("Error:", err);
    res.status(500).json({ error: "Something went wrong" });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

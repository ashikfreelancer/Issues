import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory "database" for the preview
  let users = [
    { id: 'u-1', name: 'Super Admin Sarah', email: 'sarah@example.com', phone: '01711111111', password: 'Password123!', role: 'super_admin', isApproved: true, createdAt: '2026-01-01' },
    { id: 'u-2', name: 'Admin John', email: 'john@example.com', phone: '01722222222', password: 'Password123!', role: 'admin', isApproved: true, createdAt: '2026-01-02' },
    { id: 'u-3', name: 'Branch User 1', email: 'branch1@example.com', phone: '01733333333', password: 'Password123!', role: 'branch', branchId: 'br-1', isApproved: true, createdAt: '2026-01-03' },
  ];

  let issues = [
    {
      id: 'iss-1',
      branchId: 'br-1',
      branchName: 'Branch 1',
      title: 'Network Connectivity Issue',
      description: 'The main server connection is intermittent since morning.',
      status: 'pending',
      createdAt: '2026-04-05T10:00:00Z',
    }
  ];

  // API Routes
  app.get("/api/users", (req, res) => res.json(users));
  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      if (!user.isApproved) return res.status(403).json({ error: "Pending approval" });
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.post("/api/register", (req, res) => {
    const newUser = { ...req.body, id: `u-${Date.now()}`, isApproved: req.body.role === 'super_admin', createdAt: new Date().toISOString() };
    users.push(newUser);
    res.json(newUser);
  });

  app.get("/api/issues", (req, res) => res.json(issues));
  app.post("/api/issues", (req, res) => {
    const newIssue = { ...req.body, id: `iss-${Date.now()}`, status: 'pending', createdAt: new Date().toISOString() };
    issues.push(newIssue);
    res.json(newIssue);
  });

  app.post("/api/approve-user", (req, res) => {
    const { userId } = req.body;
    users = users.map(u => u.id === userId ? { ...u, isApproved: true } : u);
    res.json({ success: true });
  });

  app.post("/api/approve-issue", (req, res) => {
    const { issueId, status, approvedBy } = req.body;
    issues = issues.map(iss => {
      if (iss.id === issueId) {
        if (status === 'admin_approved') return { ...iss, status, adminApprovedBy: approvedBy };
        if (status === 'successful') return { ...iss, status, superAdminApprovedBy: approvedBy };
      }
      return iss;
    });
    res.json({ success: true });
  });

  app.post("/api/reset-password", (req, res) => {
    const { userId, newPassword } = req.body;
    users = users.map(u => u.id === userId ? { ...u, password: newPassword } : u);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

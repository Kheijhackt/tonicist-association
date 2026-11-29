// api/admin-auth.js
import process from "node:process";

// backend function for password verification
export function verifyAdminPassword(password) {
  return (
    typeof password === "string" &&
    password.length > 0 &&
    Boolean(process.env.ADMIN_PASSWORD) &&
    password === process.env.ADMIN_PASSWORD
  );
}

// frontend handler endpoint
export default function handler(req, res) {
  const { password } = req.body;
  if (verifyAdminPassword(password)) {
    return res.status(200).json({ authenticated: true });
  }
  res.status(401).json({ authenticated: false });
}

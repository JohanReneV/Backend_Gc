import jwt from "jsonwebtoken";

export default function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Token no proporcionado" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecret");
    req.user = decoded; // Contiene id, role, jenaId
    next();
  } catch (err) {
    res.status(403).json({ error: "Token inválido o expirado" });
  }
}

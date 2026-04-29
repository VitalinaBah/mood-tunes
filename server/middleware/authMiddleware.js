import jwt from "jsonwebtoken";

export default function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Не авторизований" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // Include role from token so adminMiddleware can check it without a DB query
    req.user = { id: payload.id, role: payload.role ?? "user" };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Токен недійсний або прострочений" });
  }
}

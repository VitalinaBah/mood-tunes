/**
 * adminMiddleware — must be used AFTER authMiddleware.
 * Checks that req.user.role === "admin"; otherwise responds 403.
 */
export default function adminMiddleware(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Доступ заборонено. Потрібні права адміністратора." });
  }
  next();
}

import { Router } from "express";
import {
  getCsrfToken,
  login,
  loginSchema,
  logout,
  me,
  register,
  registerSchema,
} from "../controllers/authController";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";

const router = Router();

router.get("/csrf", getCsrfToken);
router.post("/register", validateBody(registerSchema), register);
router.post("/login", validateBody(loginSchema), login);
router.post("/logout", logout);
router.get("/me", requireAuth, me);

export default router;

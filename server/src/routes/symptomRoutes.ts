import { Router } from "express";
import { listSymptoms } from "../controllers/medicineController";

const router = Router();

router.get("/", listSymptoms);

export default router;

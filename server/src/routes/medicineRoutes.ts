import { Router } from "express";
import {
  getMedicineById,
  getMedicineCategories,
  listMedicines,
} from "../controllers/medicineController";

const router = Router();

router.get("/", listMedicines);
router.get("/categories", getMedicineCategories);
router.get("/:id", getMedicineById);

export default router;

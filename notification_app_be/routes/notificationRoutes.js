import express from "express";
import { getTopNotificationsController } from "../controllers/notificationController.js";

const router = express.Router();

router.get("/top", getTopNotificationsController);

export default router;   
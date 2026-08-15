import { Router } from "express";
import { authenticateUser } from "../middlewares/authUser";
import { fetchAllChatMessages, fetchHomeInfo } from "../Controllers/contentControllers";
const router: Router = Router();

router.route("/home").get(authenticateUser , fetchHomeInfo);
router.route("/chat/:roomId").get(authenticateUser ,fetchAllChatMessages);

export default router;
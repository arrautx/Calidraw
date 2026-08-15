import { Router } from "express";
import { signupController , signinController , signoutController , infoController } from "../Controllers/authControllers";
import { authenticateUser } from "../middlewares/authUser";

const router: Router = Router();

router.route("/signup").post(signupController);
router.route("/signin").post(signinController);
router.route("/signout").post(signoutController);
router.route("/info").get(authenticateUser , infoController);

export default router;




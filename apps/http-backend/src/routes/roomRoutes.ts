import { Router } from "express"
import { createPublicRoomController, createRoomController  , fetchAllRoomsController, joinRoomController, deleteRoomController} from "../Controllers/roomController";
import { authenticateUser } from "../middlewares/authUser";


const router: Router = Router();

router.route("/public").post(createPublicRoomController);
router.route("/create").post(authenticateUser , createRoomController);
router.route("/join").post(authenticateUser , joinRoomController);
router.route("/all").get(authenticateUser , fetchAllRoomsController);
router.route("/:roomId").get(authenticateUser , fetchAllRoomsController).delete(authenticateUser , deleteRoomController);

export default router;
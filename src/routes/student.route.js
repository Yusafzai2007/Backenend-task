import { Router } from "express";
import {
  singupuser,
  getalluser,
  loggedinuser,
  addstudent,
  getaddstudent,
  delestudentdata,
  editstudent,
  logoutuser
} from "../controllers/user.constroller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { jwtverify } from "../middlewares/auth.middleware.js";
const route = Router();
// http://localhost:4000/createuser/singup
route.post("/singup", singupuser);
// http://localhost:4000/createuser/login
route.post("/login", loggedinuser);
// http://localhost:4000/createuser/getalluser
route.get("/getalluser", getalluser);
// http://localhost:4000/createuser/getaddstudent
route.get("/getaddstudent", getaddstudent);
// http://localhost:4000/createuser/delestudentdata
route.post("/delestudentdata/:id", delestudentdata);

// http://localhost:4000/createuser/editstudent
route.post("/editstudent/:id", editstudent);

// http://localhost:4000/createuser/student
route.post(
  "/student",
  upload.fields([
    {
      name: "studentimg",
      count: 1,
    },
  ]),
  addstudent
);


// http://localhost:4000/createuser/logout
route.route("/logout").post(jwtverify,logoutuser)
export default route;

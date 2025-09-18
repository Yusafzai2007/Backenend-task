import { asynchandler } from "../utils/asynchandler.js";
import { singup } from "../models/singup.model.js";
import { ApiError } from "../utils/apierror.js";
import { ApiResponse } from "../utils/apiresponse.js";
import { student } from "../models/student.model.js";
import { uploadimg } from "../utils/cloudinary.js";
import mongoose from "mongoose";
const genratetoken = async (userId) => {
  try {
    const user = await singup.findById(userId);
    const accesstoken = await user.isaccesstoken();
    const refreshtoken = await user.isrefreshtoken();
    return { accesstoken, refreshtoken };
  } catch (error) {
    throw new ApiError(500, "token genreate problem", error);
  }
};
const singupuser = asynchandler(async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    throw new ApiError("All fields are required", 400);
  }
  const existinguser = await singup.findOne({ email });
  if (existinguser) {
    throw new ApiError("User already exists", 400);
  }

  const user = await singup.create({
    username,
    email,
    password,
  });

  const singupdata = await singup.findById(user._id).select("-password ");

  res
    .status(201)
    .json(new ApiResponse(201, singupdata, "User created successfully"));
});

const getalluser = asynchandler(async (req, res) => {
  const students = await singup.find();

  if (!students || students.length === 0) {
    throw new ApiError("No user found", 404);
  }

  res.status(200).json({
    statuscode: 200,
    message: "All user data",
    user: students,
  });
});

const loggedinuser = asynchandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "all filed are required");
  }

  const existemail = await singup.findOne({ email });

  if (!existemail) {
    throw new ApiError(404, "email does not required");
  }

  const passwordcheck = await existemail.ispasswordcorrect(password);

  if (!passwordcheck) {
    throw new ApiError(404, "password wrong");
  }

  const { accesstoken, refreshtoken } = await genratetoken(existemail._id);
  console.log("accesstoken", accesstoken);
  console.log("refreshtoken", refreshtoken);

  const loggedinuser = await singup.findById(existemail._id);
  const option = {
    httpOnly: true,
    secure: false,
  };

  res
    .status(200)
    .cookie("accesstoken", accesstoken, option)
    .cookie("refreshtoken", refreshtoken, option)
    .json(new ApiResponse(200, "user logged in successfully"));
});

const addstudent = asynchandler(async (req, res) => {
  let { data } = req.body;

  if (data) {
    data = JSON.parse(data);
  }

  const { name, email, course, age, city } = data;

  if (!name || !email || !course || !age || !city) {
    throw new ApiError(400, "all fields are required");
  }

  // Check if student already exists
  let existdata = await student.findOne({
    $or: [{ name }, { email }],
  });

  if (existdata) {
    throw new ApiError(400, "student already exists");
  }

  // 🟢 Step 1: Save student without image
  const newStudent = await student.create({
    name,
    email,
    course,
    age,
    city,
    studentimg: null, // image baad me add hogi
  });

  // 🟢 Step 2: Response turant bhej do
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        newStudent,
        "Student created successfully (image uploading in background)"
      )
    );

  // 🟢 Step 3: Background me image upload karo
  setTimeout(async () => {
    try {
      let imgstudent = req.files?.studentimg?.[0]?.path;
      if (imgstudent) {
        let studentimg = await uploadimg(imgstudent);

        // Update record with Cloudinary URL
        await student.findByIdAndUpdate(newStudent._id, {
          $set: { studentimg: studentimg.url },
        });

        console.log(`✅ Image uploaded & student updated: ${newStudent._id}`);
      }
    } catch (err) {
      console.error("❌ Background upload failed:", err.message);
    }
  }, 0);
});

const getaddstudent = asynchandler(async (req, res) => {
  const students = await student.find();
  if (!students || students.length === 0) {
    throw new ApiError(400, "student datat is empty");
  }

  res.status(200).json({
    message: "success",
    statuscode: 200,
    students,
  });
});

const delestudentdata = asynchandler(async (req, res) => {
  const { id } = req.params;

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Valid Student ID is required");
  }

  const studentdata = await student.deleteOne({ _id: id });

  if (studentdata.deletedCount === 0) {
    throw new ApiError(404, "Student not found or already deleted");
  }

  res
    .status(200)
    .json(new ApiResponse(200, "Student data deleted successfully"));
});

const editstudent = asynchandler(async (req, res) => {
  const { id } = req.params; // student id URL se ayegi
  const { name, email, course, age, city } = req.body;

  if (!name || !email || !course || !age || !city) {
    throw new ApiError(400, "All fields are required");
  }

  const updatedStudent = await student.findByIdAndUpdate(
    id,
    {
      $set: {
        name,
        email,
        course,
        age,
        city,
      },
    },
    { new: true }
  );

  if (!updatedStudent) {
    throw new ApiError(404, "Student not found or not updated");
  }

  res
    .status(200)
    .json(new ApiResponse(200, "Student updated successfully", updatedStudent));
});



const logoutuser=asynchandler(async (req,res) => {
  await singup.findByIdAndUpdate(
    req.user._id,
  )
  const option={
  httpOnly:true,
  secure:true
}
  res
    .clearCookie("accesstoken")
    .clearCookie("refreshtoken")
    .status(200)
    .json(new ApiResponse(200, null, "User logged out successfully"));
})











export {
  editstudent,
  singupuser,
  getalluser,
  loggedinuser,
  addstudent,
  getaddstudent,
  delestudentdata,
  logoutuser
};

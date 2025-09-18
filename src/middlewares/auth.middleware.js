






import { asynchandler } from "../utils/asynchandler.js";
import { ApiError } from "../utils/apierror.js";
import { singup } from "../models/singup.model.js";
import { ApiResponse } from "../utils/apiresponse.js";
import jwt from "jsonwebtoken";






const jwtverify=asynchandler(async (req,res,next) => {
   try {
     const token=req.cookies?.accesstoken||req.header("Authorization")?.replace("Bearer ","")
 
     if (!token) {
         throw new ApiError(402,"You are not loogged in")
     }
 
     const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
     const user=await singup.findById(decoded?._id).select("-password")
 
     if (!user) {
         throw new ApiError(420,"unauthorized request")
     }
 
     req.user=user
 next()
   } catch (error) {
        throw new ApiError(error,"auth middleaweare.js")
   }




})

export {jwtverify}
















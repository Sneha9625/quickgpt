import jwt from "jsonwebtoken";
import User from "../models/User.js";



export const protect = async (req,res,next)=>{
 let token = req.headers.authorization;

 // token must be provided
 if(!token){
    return res.status(401).json({success: false, message: "not authorized, token missing"})
 }

 // support "Bearer <token>" or raw token
 if(typeof token === 'string' && token.startsWith('Bearer ')){
    token = token.split(' ')[1]
 }

 try {
   const decoded = jwt.verify(token, process.env.JWT_SECRET)
   const userId = decoded.id;

   const user = await User.findById(userId);

   if(!user){
      return res.status(401).json({success: false, message: "not authorized, user not found"})
   }

   req.user = user;
   next()

 } catch (error) {
   res.status(401).json({success:false, message:"not authorized, token failed"})
 }
}
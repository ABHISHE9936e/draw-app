import { prismaClient } from "@repo/db/client";
import { Router } from "express";
import { AuthenticatedRequest } from "../middleware/middleware1.js";
import { authenticateToken } from "../middleware/middleware1.js";

const getChatrouter:Router = Router();

getChatrouter.get("/chats/:roomId",authenticateToken,async(req,res)=>{
  const roomId = req.params.roomId
  if (typeof roomId !== "string") {
    return res.status(400).send("Invalid room ID")
  }

  try{
  const chats = await prismaClient.chat.findMany({
   where:{
     roomId: roomId
   },
    orderBy:{
        id:"asc"

    },
    take:50
  })
  res.status(200).json({
    messages:chats
  })
}
catch(err){
    res.status(500).send("Server error")
}

})

export default getChatrouter;

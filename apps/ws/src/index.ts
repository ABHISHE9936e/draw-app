import { WebSocketServer, WebSocket } from "ws";
import jwt, { JwtPayload } from "jsonwebtoken";
import { JWT_Secret } from "@repo/backendcommon/config";
import { prismaClient } from "@repo/db/client";
const PORT = Number(process.env.WS_PORT) || 8080;
const JWT_SECRET = JWT_Secret

interface user {
  ws:WebSocket,
  rooms:string[],
  userId:string
}
const users:user[] =[]; 

const wss = new WebSocketServer({ port: PORT });

wss.on("connection", function connection(ws: WebSocket, req) {
  const url = req.url;
  if (!url) {
    ws.close(1008, "Invalid URL");
    return;
  }

  const queryParams = new URLSearchParams(url.split("?")[1]);
  const token = queryParams.get("token");

  if (!token) {
    ws.close(1008, "Token missing");
    return;
  }

  let email: string;
  let id:string;
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload | string;
    if (typeof decoded === "string" || !decoded.email) {
      ws.close(1008, "Wrong JWT");
      return;
    }
    if(typeof decoded === "string" || !decoded.userId){
       ws.close(1008,"Wrong JWT");
       return;
    }
    email = decoded.email as string; 
    id = decoded.userId as string;

    users.push({
      ws,
     rooms:[],
    userId:id
    })



  } catch {
    ws.close(1008, "Invalid or expired token");
    return;
  }

  console.log("Authenticated WS user:", email);

  // CHANGED: Added "close" listener to remove disconnected clients from `users` so dead sockets don't stay in memory or receive broadcasts.
  // PREVIOUS: No `ws.on("close", ...)` handler existed.
  ws.on("close", () => {
    const index = users.findIndex((x) => x.ws === ws);
    if (index !== -1) {
      users.splice(index, 1);
    }
  });

  ws.on("message", async (data) => {
   // CHANGED: Convert incoming `Buffer` (or string) to UTF-8 text instead of rejecting non-strings, since `ws` typically sends message frames as Buffers.
   // PREVIOUS: if(typeof data !=="string"){ ws.send("please send data in valid format"); return }
   const rawMessage = typeof data === "string" ? data : data.toString("utf8");

   // CHANGED: Wrapped `JSON.parse` in a try/catch so malformed JSON sends an error instead of crashing the server.
   // PREVIOUS: const parsedData = JSON.parse(data as string);
   let parsedData: any;
   try {
     parsedData = JSON.parse(rawMessage);
   } catch {
     ws.send("please send data in valid format");
     return;
   }

   if(parsedData.type ==="JOIN_ROOM"){
       const user = users.find(x=>x.ws===ws);
       let roomId = parsedData.sendingRoomId;
       const slug = parsedData.slug;
       if(!roomId&&slug){
        const room = await prismaClient.room.findUnique({
          where:{
            slug:slug
          },
          select:{
            id:true
          }
        })
        roomId = room?.id;
       }
    if(!roomId){
      return;
    }  

       user?.rooms.push(roomId);
     }

   if(parsedData.type ==="LEAVE_ROOM"){
    const user = users.find(x=>x.ws===ws);
    if(!user){
      return ;
    }
       let roomId = parsedData.sendingRoomId;
       const slug = parsedData.slug;
       if(!roomId&&slug){
        const room = await prismaClient.room.findUnique({
          where:{
            slug:slug
          },
          select:{
            id:true
          }
        })
        roomId = room?.id;
       }
    if(!roomId){
      return;
    } 


    user.rooms = user.rooms.filter(room => room !==roomId);
   }
   if(parsedData.type==="CHAT"){
    const user = users.find(x=>x.ws==ws);
    if(!user){
      return
    }
    let sendingRoomId = parsedData.sendingRID; 
    const slug = parsedData.slug;
    if(!sendingRoomId&&slug){
        const room  = await prismaClient.room.findUnique({
       where: {
         slug: slug,
          },
       select: {
           id: true,
     },
});
sendingRoomId = room?.id;
    }
if(!sendingRoomId){
  return;
}
    
    for(const user of users){
      if(user.rooms.includes(sendingRoomId)&&user.ws!==ws){
           user.ws.send(JSON.stringify({
            type:"CHAT",
            message:parsedData.message,
            sendingRoomId


           }));
      }
    }
    interface ChatData {
      message: string;
      userId: string;
      roomId: string;
    }

     
      try {
        await prismaClient.chat.create({
          data: {
            message: JSON.stringify(parsedData.message),
            userId: id,
            roomId: sendingRoomId,
          } as ChatData,
        });
      } catch (err: unknown) {
        ws.send("Internal error");
      }
  

  

   }

  });
});
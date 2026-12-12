import { authenticateToken } from "../middleware/middleware1.js";
import { Router } from "express";
import { AuthenticatedRequest } from "../middleware/middleware1.js";
import { createRoomSchema } from "@repo/common/commonZod";
import { prismaClient } from "@repo/db/client";

const routerRoom: Router = Router();

routerRoom.post(
  "/create-room",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    const parsed = createRoomSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    try {
      const { slug } = parsed.data;
      
      const id = req.userId;
      if (!id) {
        return res.status(400).send("id not defined");
      }
      const room = await prismaClient.room.create({
        data: {
          slug,
          adminId: id,
        },
      });
      return res.status(201).json({
        room: {
          roomId: room.id,
          createdBy: req.email,
          slug,
        },
      });
    } catch (err) {
      return res.status(500).json({ error: err });
    }
  }
);

// CHANGED (antigravity frontend first change): Added GET /room/:slug so clients joining a room by slug can resolve its roomId UUID and load chat history.
// PREVIOUS: Only POST /create-room existed in this router.
routerRoom.get(
  "/:slug",
  authenticateToken,
  async (req: AuthenticatedRequest, res) => {
    const rawSlug = req.params.slug;
    const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug;
    if (!slug) {
      return res.status(400).json({ message: "Room slug is required" });
    }

    try {
      const room = await prismaClient.room.findUnique({
        where: { slug },
        select: { id: true, slug: true },
      });

      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      return res.status(200).json({
        room: {
          roomId: room.id,
          slug: room.slug,
        },
      });
    } catch (err) {
      return res.status(500).json({ error: err });
    }
  }
);

export default routerRoom;

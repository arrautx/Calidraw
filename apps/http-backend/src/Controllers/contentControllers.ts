import { Request, Response } from "express";
import { prismaClient } from "@repo/db";

export async function fetchHomeInfo(req: Request, res: Response) {
  try {
    const userId = req.userId;
    const title = req.query.title as string | undefined;

    if (!userId) {
      res.status(401).json({
        message: "User Id not found",
      });
      return;
    }

    const rooms = await prismaClient.room.findMany({
      where: {
        participants: {
          some: {
            userId,
          },
        },

        ...(title
          ? {
              title: {
                contains: title,
                mode: "insensitive",
              },
            }
          : {}),
      },

      select: {
        id: true,
        title: true,
        joinCode: true,

        chats: {
          orderBy: {
            serialNumber: "desc",
          },
          take: 1,

          select: {
            message: true,
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    const roomsWithChat = rooms.map((room) => ({
      id: room.id,
      title: room.title,
      joinCode: room.joinCode,
      Chat: room.chats,
    }));

    res.status(200).json({
      rooms: roomsWithChat,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Could not fetch rooms",
    });
  }
}

export async function fetchAllChatMessages(req: Request, res: Response) {
  try {
    const userId = req.userId;
    const rawRoomId = req.params.roomId;
    const roomId = Array.isArray(rawRoomId) ? rawRoomId[0] : rawRoomId;
    const lastSrNo = req.query.lastSrNo as string | undefined;

    // 1. Check authentication
    if (!userId) {
      res.status(401).json({
        message: "User Id not found",
      });
      return;
    }

    
    if (!roomId) {
      res.status(400).json({
        message: "Room Id required",
      });
      return;
    }

    
    const participation = await prismaClient.roomParticipant.findUnique({
      where: {
        userId_roomId: {
          userId,
          roomId,
        },
      },
    });

    if (!participation) {
      res.status(403).json({
        message: "User not part of the room",
      });
      return;
    }

    
    const messages = await prismaClient.chat.findMany({
      where: {
        roomId,

        ...(lastSrNo
          ? {
              serialNumber: {
                lt: parseInt(lastSrNo, 10),
              },
            }
          : {}),
      },

      select: {
        id: true,
        message: true,
        serialNumber: true,
        createdAt: true,
        userId: true,
        roomId: true,

        user: {
          select: {
            username: true,
          },
        },
      },

      orderBy: {
        serialNumber: "desc",
      },

      take: 25,
    });

    messages.reverse();

    res.status(200).json({
      messages,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Could not fetch messages",
    });
  }
}

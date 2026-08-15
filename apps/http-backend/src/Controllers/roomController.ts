import { Response, Request } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prismaClient } from "@repo/db";
import { random } from "../utils";
import { JoinRoomSchema, CreateRoomSchema } from "@workspace/common";

export async function createPublicRoomController(req: Request, res: Response) {
  try {
    const { title } = req.body ?? {};
    const roomTitle =
      typeof title === "string" && title.trim()
        ? title.trim().slice(0, 80)
        : "Untitled canvas";

    // Create an anonymous guest user so the room can exist without sign-in.
    // The guest is issued the same JWT cookie as a signed-in user, which lets
    // the rest of the flow (room fetch, chat, presence) work unchanged.
    const guest = await prismaClient.user.create({
      data: {
        username: `guest_${random(10)}`,
        name: "Guest",
        password: await bcrypt.hash(random(16), 10),
      },
    });

    const room = await prismaClient.room.create({
      data: {
        title: roomTitle,
        joinCode: random(6),
        adminId: guest.id,
        participants: {
          create: {
            userId: guest.id,
          },
        },
      },
      include: {
        admin: {
          select: {
            username: true,
          },
        },
        chats: {
          orderBy: {
            serialNumber: "desc",
          },
          take: 1,
          include: {
            user: {
              select: {
                username: true,
              },
            },
          },
        },
      },
    });

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET not defined");
    }

    const token = jwt.sign({ userId: guest.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("jwt", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      message: "Canvas created successfully",
      room,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error creating canvas",
    });
  }
}

export async function createRoomController(req: Request, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({
        message: "User Id not found",
      });
      return;
    }
    const { title } = req.body;
    const room = await prismaClient.room.create({
      data: {
        title,
        joinCode: random(6),
        adminId: userId,
        participants: {
          create: {
            userId,
          },
        },
      },
      include: {
        admin: {
          select: {
            username: true,
          },
        },
        chats: {
          orderBy: {
            serialNumber: "desc",
          },
          take: 1,
          include: {
            user: {
              select: {
                username: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json({
      message: "Room created successfully",
      room,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error creating room",
    });
  }
}

export async function joinRoomController(req: Request, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({
        message: "User Id not found",
      });
      return;
    }

    const validInputs = JoinRoomSchema.safeParse(req.body);

    if (!validInputs.success) {
      res.status(400).json({
        message: "Invalid Input",
      });
      return;
    }

    const joinCode = validInputs.data.joinCode.replace(/\s/g, "").toUpperCase();

    // Find room
    const room = await prismaClient.room.findUnique({
      where: {
        joinCode,
      },
      include: {
        admin: {
          select: {
            username: true,
          },
        },
        chats: {
          orderBy: {
            serialNumber: "desc",
          },
          take: 1,
          include: {
            user: {
              select: {
                username: true,
              },
            },
          },
        },
      },
    });

    if (!room) {
      res.status(404).json({
        message: "Room not found",
      });
      return;
    }

    const existingParticipation = await prismaClient.roomParticipant.findUnique(
      {
        where: {
          userId_roomId: {
            userId,
            roomId: room.id,
          },
        },
      },
    );

    if (existingParticipation) {
      res.status(200).json({
        message: "Already joined this room",
        room,
      });
      return;
    }

    await prismaClient.roomParticipant.create({
      data: {
        userId,
        roomId: room.id,
      },
    });

    res.status(200).json({
      message: "Room joined successfully",
      room,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Faced error joining room, please try again",
    });
  }
}

export async function fetchAllRoomsController(req: Request, res: Response) {
  try {
    const userId = req.userId;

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
      },

      include: {
        admin: {
          select: {
            username: true,
          },
        },

        chats: {
          orderBy: {
            serialNumber: "desc",
          },
          take: 1,

          include: {
            user: {
              select: {
                username: true,
              },
            },
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      message: "Rooms fetched successfully",
      rooms,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error fetching rooms",
    });
  }
}

export async function deleteRoomController(req: Request, res: Response) {
  try {
    const userId = req.userId;
    const rawRoomId = req.params.roomId;
    const roomId = Array.isArray(rawRoomId) ? rawRoomId[0] : rawRoomId;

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

    const room = await prismaClient.room.findUnique({
      where: {
        id: roomId,
      },
      select: {
        adminId: true,
      },
    });

    if (!room) {
      res.status(404).json({
        message: "Room not found",
      });
      return;
    }

    if (room.adminId !== userId) {
      res.status(403).json({
        message: "You are not authorized to delete this canvas",
      });
      return;
    }

    // Delete dependent records first to satisfy foreign key constraints,
    // then remove the room itself — all in a single transaction.
    await prismaClient.$transaction([
      prismaClient.chat.deleteMany({
        where: {
          roomId,
        },
      }),
      prismaClient.roomParticipant.deleteMany({
        where: {
          roomId,
        },
      }),
      prismaClient.room.delete({
        where: {
          id: roomId,
        },
      }),
    ]);

    res.status(200).json({
      message: "Room deleted successfully",
      roomId,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error deleting room",
    });
  }
}

export async function fetchRoomByIdController(req: Request, res: Response) {
  try {
    const userId = req.userId;
    const rawRoomId = req.params.roomId;
    const roomId = Array.isArray(rawRoomId) ? rawRoomId[0] : rawRoomId;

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

    const room = await prismaClient.room.findFirst({
      where: {
        id: roomId,
        participants: {
          some: {
            userId: userId,
          },
        },
      },
      include: {
        admin: {
          select: {
            id: true,
            username: true,
            name: true,
            photo: true,
          },
        },
      },
    });

    if (!room) {
      res.status(404).json({
        message: "Room not found",
      });
      return;
    }

    res.status(200).json({
      message: "Room fetched successfully",
      room,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error fetching room",
    });
  }
}

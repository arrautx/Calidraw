import { WebSocketServer, WebSocket } from "ws";
import { prismaClient } from "@repo/db";
import jwt, { JwtPayload } from "jsonwebtoken";
import { config } from "dotenv";
import path from "path";
import { IncomingMessage } from "http";
config({
  path: path.resolve(__dirname, "../.env"),
});
const PORT = Number(process.env.PORT);
const JWT_SECRET = process.env.JWT_SECRET || "kjhytfrde45678iuytrfdcfgy6tr";
const wss = new WebSocketServer({
  port: PORT,
});
console.log(`[WS Server] Running on port ${PORT}`);

interface WSUserStatus {
  verified: boolean;
  userId?: string;
}

interface WSConnection {
  userId: string;
  socket: WebSocket;
}

const activeRooms = new Map<string, WSConnection[]>();
const roomMembershipBySocket = new Map<WebSocket, Set<string>>();
const userVerificationStatus = new Map<WebSocket, WSUserStatus>();

function sendMessage(socket: WebSocket, data: Record<string, unknown>) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(data));
  }
}

function sendError(socket: WebSocket, content: string) {
  sendMessage(socket, {
    type: "error_message",
    content,
  });
}

function getAuthenticatedUser(socket: WebSocket): string | null {
  const status = userVerificationStatus.get(socket);

  if (!status?.verified || !status.userId) {
    return null;
  }

  return status.userId;
}

function addSocketToRoom(roomId: string, socket: WebSocket, userId: string) {
  const roomConnections = activeRooms.get(roomId) || [];

  if (roomConnections.some((connection) => connection.socket === socket)) {
    return false;
  }

  const updatedConnections = [...roomConnections, { userId, socket }];
  activeRooms.set(roomId, updatedConnections);

  const roomMemberships =
    roomMembershipBySocket.get(socket) || new Set<string>();
  roomMemberships.add(roomId);
  roomMembershipBySocket.set(socket, roomMemberships);

  return true;
}

function removeSocketFromRoom(roomId: string, socket: WebSocket) {
  const roomConnections = activeRooms.get(roomId);

  if (!roomConnections) {
    return false;
  }

  const updatedConnections = roomConnections.filter(
    (connection) => connection.socket !== socket,
  );

  if (updatedConnections.length === 0) {
    activeRooms.delete(roomId);
    console.log(`[WS Server] Room ${roomId} is now empty`);
  } else {
    activeRooms.set(roomId, updatedConnections);
  }

  const roomMemberships = roomMembershipBySocket.get(socket);

  if (roomMemberships) {
    roomMemberships.delete(roomId);

    if (roomMemberships.size === 0) {
      roomMembershipBySocket.delete(socket);
    }
  }

  return true;
}

function isSocketInRoom(roomId: string, socket: WebSocket): boolean {
  return roomMembershipBySocket.get(socket)?.has(roomId) ?? false;
}

async function isUserRoomParticipant(
  userId: string,
  roomId: string,
): Promise<boolean> {
  const participation = await prismaClient.roomParticipant.findUnique({
    where: {
      userId_roomId: {
        userId,
        roomId,
      },
    },
  });

  return !!participation;
}

function broadcastToRoom(roomId: string, data: Record<string, unknown>) {
  const connections = activeRooms.get(roomId);

  if (!connections) {
    return;
  }

  connections.forEach((connection) => {
    sendMessage(connection.socket, data);
  });
}

function broadcastToOthers(
  roomId: string,
  senderSocket: WebSocket,
  data: Record<string, unknown>,
) {
  const connections = activeRooms.get(roomId);

  if (!connections) {
    return;
  }

  connections.forEach((connection) => {
    if (connection.socket !== senderSocket) {
      sendMessage(connection.socket, data);
    }
  });
}

function removeSocketFromAllRooms(socket: WebSocket, userId?: string) {
  const roomIds = roomMembershipBySocket.get(socket);

  if (!roomIds) {
    return;
  }

  for (const roomId of roomIds) {
    const connections = activeRooms.get(roomId);

    if (
      !connections ||
      !connections.some((connection) => connection.socket === socket)
    ) {
      continue;
    }

    if (userId) {
      broadcastToOthers(roomId, socket, {
        type: "user_left_room",
        userId,
        roomId,
      });
    }

    removeSocketFromRoom(roomId, socket);
  }

  roomMembershipBySocket.delete(socket);
}

wss.on("connection", async (socket: WebSocket, req: IncomingMessage) => {
  console.log("[WS Server] New connection");

  userVerificationStatus.set(socket, {
    verified: false,
  });
  const url = req.url || "";

  console.log("[WS Server] Request URL:", url);

  const searchParams = new URLSearchParams(url.split("?")[1] || "");

  console.log("[WS Server] Query params:", searchParams.toString());

  const token = searchParams.get("token");

  console.log("[WS Server] Token:", token);

  if (!token) {
    sendError(socket, "Token not found");

    socket.close();

    return;
  }
  try {
    const verified = jwt.verify(token, JWT_SECRET) as JwtPayload;

    console.log("[WS Server] Verified JWT:", verified);

    if (!verified.userId || typeof verified.userId !== "string") {
      sendError(
        socket,
        "Corrupted authentication token. Please sign in again.",
      );

      socket.close();
      return;
    }
    const user = await prismaClient.user.findUnique({
      where: {
        id: verified.userId,
      },
      select: {
        id: true,
        username: true,
        name: true,
        photo: true,
      },
    });

    if (!user) {
      sendError(
        socket,
        "Your account could not be verified. Please sign in again.",
      );

      socket.close();

      return;
    }

    userVerificationStatus.set(socket, {
      verified: true,
      userId: user.id,
    });

    console.log(`[WS Server] User authenticated: ${user.id}`);

    sendMessage(socket, {
      type: "connection_ready",
      userId: user.id,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        photo: user.photo,
      },
    });
  } catch (error) {
    console.error("[WS Server] JWT verification failed:", error);

    sendError(socket, "Session expired or invalid. Please sign in again.");

    socket.close();

    return;
  }

  socket.on("message", async (data) => {
    try {
      const dataString = data.toString();

      if (dataString === "ping") {
        const userId = getAuthenticatedUser(socket);

        console.log(`[WS Server] Ping from: ${userId || "unknown"}`);

        socket.send("pong");

        return;
      }
      const userId = getAuthenticatedUser(socket);

      if (!userId) {
        sendError(socket, "User not authenticated");

        return;
      }

      let message;

      try {
        message = JSON.parse(dataString);
      } catch {
        sendError(socket, "Invalid JSON message");

        return;
      }
      if (!message.type) {
        sendError(socket, "Message type is required");

        return;
      }
      switch (message.type) {
        case "join_room": {
          const roomId = message.roomId;

          if (!roomId) {
            sendError(socket, "roomId is required");

            return;
          }

          const room = await prismaClient.room.findUnique({
            where: {
              id: roomId,
            },
            select: {
              id: true,
              title: true,
              joinCode: true,
              adminId: true,
            },
          });

          if (!room) {
            sendError(socket, "Room not found");

            return;
          }
          const isAdmin = room.adminId === userId;
          const isParticipant = await isUserRoomParticipant(userId, roomId);

          if (!isAdmin && !isParticipant) {
            sendError(socket, "You are not a participant of this room");

            return;
          }

          if (isSocketInRoom(roomId, socket)) {
            sendError(socket, "You are already connected to this room");

            return;
          }

          addSocketToRoom(roomId, socket, userId);

          console.log(`[WS Server] User ${userId} joined room ${roomId}`);

          sendMessage(socket, {
            type: "room_joined",
            roomId: room.id,
            title: room.title,
          });
          broadcastToOthers(roomId, socket, {
            type: "user_joined_room",
            userId,
            roomId,
          });

          const currentUsers =
            activeRooms.get(roomId)?.map((connection) => connection.userId) ||
            [];

          sendMessage(socket, {
            type: "room_users",
            roomId,
            users: currentUsers,
          });
          break;
        }

        case "leave_room": {
          const roomId = message.roomId;

          if (!roomId) {
            sendError(socket, "roomId is required");

            return;
          }

          if (!isSocketInRoom(roomId, socket)) {
            sendError(socket, "You are not connected to this room");

            return;
          }

          broadcastToOthers(roomId, socket, {
            type: "user_left_room",
            userId,
            roomId,
          });

          removeSocketFromRoom(roomId, socket);

          sendMessage(socket, {
            type: "room_left",
            roomId,
          });
          console.log(`[WS Server] User ${userId} left room ${roomId}`);
          break;
        }
        case "chat_message": {
          const roomId = message.roomId;
          const content = message.content;

          if (!roomId) {
            sendError(socket, "roomId is required");

            return;
          }

          if (typeof content !== "string" || content.trim().length === 0) {
            sendError(socket, "Message cannot be empty");

            return;
          }

          if (!isSocketInRoom(roomId, socket)) {
            sendError(socket, "You are not connected to this room");

            return;
          }

          const isAdmin = await prismaClient.room.findFirst({
            where: {
              id: roomId,
              adminId: userId,
            },
            select: {
              id: true,
            },
          });

          const isParticipant = await isUserRoomParticipant(userId, roomId);

          if (!isAdmin && !isParticipant) {
            sendError(socket, "You are not a member of this room");

            return;
          }

          const chat = await prismaClient.chat.create({
            data: {
              message: content.trim(),
              userId,
              roomId,
            },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  name: true,
                  photo: true,
                },
              },
            },
          });

          broadcastToRoom(roomId, {
            type: "chat_message",
            roomId,
            chat: {
              id: chat.id,
              serialNumber: chat.serialNumber,
              message: chat.message,
              userId: chat.userId,
              roomId: chat.roomId,
              createdAt: chat.createdAt,
              user: chat.user,
            },
          });

          break;
        }
        case "cursor": {
          const roomId = message.roomId;
          const cursor = message.cursor;

          if (!roomId) {
            sendError(socket, "roomId is required");

            return;
          }
          if (!isSocketInRoom(roomId, socket)) {
            sendError(socket, "You are not connected to this room");

            return;
          }
          broadcastToOthers(roomId, socket, {
            type: "cursor",
            roomId,
            userId,
            cursor,
          });

          break;
        }
        case "room_users": {
          const roomId = message.roomId;

          if (!roomId) {
            sendError(socket, "roomId is required");

            return;
          }
          if (!isSocketInRoom(roomId, socket)) {
            sendError(socket, "You are not connected to this room");

            return;
          }
          const connections = activeRooms.get(roomId) || [];
          sendMessage(socket, {
            type: "room_users",
            roomId,
            users: connections.map((connection) => connection.userId),
          });

          break;
        }
        default: {
          sendError(socket, `Unknown message type: ${message.type}`);

          break;
        }
      }
    } catch (error) {
      console.error("[WS Server] Message handling error:", error);
      sendError(socket, "Internal server error");
    }
  });
  socket.on("close", () => {
    const status = userVerificationStatus.get(socket);

    console.log(
      `[WS Server] Connection closed for User: ${
        status?.userId || "unverified"
      }`,
    );
    removeSocketFromAllRooms(socket, status?.userId);
    userVerificationStatus.delete(socket);
  });
  socket.on("error", (error) => {
    console.error("[WS Server] Socket error:", error);
  });
});

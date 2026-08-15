export interface User {
  id: string;
  username: string;
  name: string;
}

export interface ChatPreview {
  id: string;
  message: string;
  userId: string;
  roomId: string;
  createdAt: string;
  user: { username: string };
}

export interface Room {
  id: string;
  title: string;
  slug: string | null;
  joinCode: string;
  adminId: string;
  createdAt: string;
  admin: { username: string };
  chats: ChatPreview[];
}

export interface ChatMessage {
  id: string;
  message: string;
  serialNumber: number;
  createdAt: string;
  userId: string;
  roomId: string;
  user: { username: string };
}
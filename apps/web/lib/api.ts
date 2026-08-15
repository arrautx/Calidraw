import type { Room, User, ChatMessage } from "./types";

const API_BASE = "/api/v1";

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message =
      (data as { message?: string } | null)?.message ??
      "Something went wrong";
    throw new ApiError(message, res.status);
  }

  return data as T;
}

export async function fetchUserInfo(): Promise<{
  message: string;
  user: User;
}> {
  return request("/auth/info");
}

export async function fetchRooms(): Promise<{
  message: string;
  rooms: Room[];
}> {
  return request("/room/all");
}

export async function createRoom(title: string): Promise<{
  message: string;
  room: Room;
}> {
  return request("/room/create", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}

export async function createPublicRoom(title: string): Promise<{
  message: string;
  room: Room;
}> {
  return request("/room/public", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}

export async function joinRoom(joinCode: string): Promise<{
  message: string;
  room: Room;
}> {
  return request("/room/join", {
    method: "POST",
    body: JSON.stringify({ joinCode }),
  });
}

export async function deleteRoom(roomId: string): Promise<{
  message: string;
  roomId: string;
}> {
  return request(`/room/${roomId}`, {
    method: "DELETE",
  });
}

export async function signin(
  username: string,
  password: string
): Promise<{ message: string; user: User }> {
  return request("/auth/signin", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function signup(
  name: string,
  username: string,
  password: string
): Promise<{ message: string; user: User }> {
  return request("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, username, password }),
  });
}

export async function signout(): Promise<{ message: string }> {
  return request("/auth/signout", { method: "POST" });
}

export async function fetchChatMessages(
  roomId: string
): Promise<{ messages: ChatMessage[] }> {
  return request(`/content/chat/${roomId}`);
}

export async function fetchWsToken(): Promise<{ token: string }> {
  const res = await fetch("/api/ws-token", { credentials: "include" });
  if (!res.ok) throw new ApiError("Not authenticated", res.status);
  return res.json();
}

export { ApiError };
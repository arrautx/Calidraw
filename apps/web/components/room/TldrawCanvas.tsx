"use client";

/**
 * TldrawCanvas — wraps the tldraw editor with the development demo sync.
 *
 * DEVELOPMENT ONLY: `useSyncDemo` syncs canvas state through tldraw's public
 * demo WebSocket server (wss://sync.tldraw.com). This must NOT be used in
 * production. See the explanation at the bottom of this file for self-hosting.
 */

import { memo } from "react";
import { Tldraw, type Editor } from "tldraw";
import { useSyncDemo } from "@tldraw/sync";

import { tldrawComponents } from "@/components/room/tldrawComponents";

import "tldraw/tldraw.css";

interface TldrawCanvasProps {
  roomId: string;
  userName: string;
  className?: string;
}

function TldrawCanvasInner({
  roomId,
  userName,
  className,
}: TldrawCanvasProps) {
  // Dev-only sync — uses the public demo server. Prod must use a self-hosted sync.
  const store = useSyncDemo({ roomId: `creo-${roomId}` });

  function handleMount(editor: Editor) {
    editor.user.updateUserPreferences({ name: userName });
  }

  return (
    <div className={className} data-tldraw-container data-color-mode="dark">
       <Tldraw store={store} onMount={handleMount} components={tldrawComponents} />
    </div>
  );
}

export const TldrawCanvas = memo(TldrawCanvasInner);

/* ===========================================================================
 *  Self-hosted tldraw sync — what's needed for production
 * ===========================================================================
 *
 *  1. Run a sync server (Node.js) that uses @tldraw/sync-core:
 *
 *     - Install `@tldraw/sync-core` on the server side (e.g., in ws-backend
 *       or a dedicated sync-service app).
 *     - Use `TLSyncRoom` / `TLSocketServer` from @tldraw/sync-core to manage
 *       per-room tldraw snapshots and broadcast RecordStores.
 *     - Persist snapshots (e.g., to Postgres or S3) so canvas state survives
 *       server restarts.
 *     - Authenticate the sync WebSocket the same way as the existing app WS:
 *       JWT in the query string (`?token=...`).
 *     - The sync server receives `_tldraw_update` messages and broadcasts
 *       them to all participants in the same room.
 *
 *  2. On the client, replace `useSyncDemo` with `ClientWebSocketAdapter`
 *     from `@tldraw/sync`:
 *
 *     import { ClientWebSocketAdapter, useSync } from "@tldraw/sync";
 *
 *     const adapter = new ClientWebSocketAdapter(
 *       `ws://localhost:8082/collab/YOUR_ROOM_ID`
 *     );
 *     const store = useSync({ adapter });
 *
 *  3. The sync server can live alongside the existing app WebSocket:
 *
 *     - Existing WS (port 8081): auth, room membership, chat, presence.
 *     - tldraw sync WS (e.g., port 8082 or same server, different path):
 *       canvas state, tldraw presence, cursor positions.
 *
 *  This keeps the two responsibilities cleanly separated as specified.
 * ===========================================================================
 */

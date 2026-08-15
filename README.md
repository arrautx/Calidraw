# Calidraw: Real-Time Collaborative Canvas

A real-time collaborative whiteboard that allows multiple users to join the same room, draw together, and communicate instantly.

Built with modern web technologies and real-time communication to provide a smooth collaborative canvas experience.

## 🚀 Live Demo

**Calidraw:** <img width="1916" height="1048" alt="image" src="https://github.com/user-attachments/assets/5b62ce0b-9943-4784-ac47-bd8d08af6f60" />


**Demo Video:** [YouTube](https://youtu.be/TD-tI51fReo)

---
## 🏗️ Architecture

Calidraw is built as a full-stack application with a frontend responsible for the collaborative canvas and a Node.js backend responsible for authentication, rooms, and real-time communication.

```mermaid
graph TD

    subgraph Frontend
        UI["React / Next.js UI"]
        Canvas["Collaborative Canvas<br/>(tldraw)"]
        State["Local Client State"]

        UI --> Canvas
        Canvas --> State
    end

    subgraph Backend
        API["Node.js / Express API"]
        WS["Socket.IO Server"]
        Rooms["Room Management"]
    end

    subgraph Database
        DB[("Database")]
    end

    UI -->|"HTTP Requests"| API
    API -->|"Read / Write"| DB

    State <-->|"Real-Time Events"| WS
    WS --> Rooms
    Rooms --> WS

    API --> DB
```

### Core Components

**Frontend** — React/Next.js, TypeScript, tldraw, Tailwind, shadcn/ui <br>
**Backend** — Node.js, Express, WebSocket<br>
**DB** — Prisma / PostgreSQL<br>

#### Frontend

The frontend provides the user interface, room experience, and collaborative drawing environment.

The canvas is designed to handle frequent drawing updates without unnecessarily re-rendering the entire application.

#### Backend API

The backend handles application-level operations such as:

* User authentication
* Room creation
* Room joining
* Room management
* Initial application data
* Database operations

## Technical decisions
 
**1. Canvas state lives outside React**
React's reconciliation is too slow for 60fps vector manipulation. All drawing state (vectors, coordinates, properties) sits in `useRef` instead of React state, so the UI stays static while the native Canvas API paints directly to the pixel buffer on `requestAnimationFrame`. Lets Creo push thousands of vectors without lag.
 
**2. Delta payloads over WebSockets, not HTTP polling**
Polling means header overhead and latency on every check. Instead there's an event-driven WS server — each draw action maps the mouse delta to a vector array and sends it as a minimal payload, not a full canvas dump. The server filters out the sender and broadcasts to the rest of the room in milliseconds.
 
**3. Hit-detection is math, not DOM events**
Everything renders to one `<canvas>` element, so there's no native `onClick` per shape. Built a small geometry engine instead — on click it walks the shape array in reverse (top z-index first) and checks whether the cursor's x/y falls inside a shape's bounding box or within point-line distance of its vectors.
 
**4. Undo/redo stores deltas, not full canvas clones**
Cloning the whole canvas after every stroke bloats memory fast. Instead each action stores just the transition from `originalDraw` to `modifiedDraw`. Undo isolates the affected shape and reverse-interpolates its properties, without touching the rest of the canvas.
 
**5. Infinite canvas via a coordinate transform**
Screen coordinates are decoupled from the theoretical workspace coordinates using `panOffset` and `zoomScale`. Every shape's absolute position is run through a transform like `(x * zoomScale) + panOffset.x` at render time, so panning and zooming never touch the underlying data.

---

# ⚙️ Getting Started

## 1. Clone the repository

```bash
git clone <your-github-repository-url>

cd Calidraw
```

## 2. Install dependencies

```bash
npm install
```

or, if you are using pnpm:

```bash
pnpm install
```

## 3. Configure environment variables

Create a `.env` file and add the required configuration:

```env
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:3000
```

Add any additional environment variables required by your backend.

## 4. Start the development server

```bash
pnpm run dev
```

or:

```bash
pnpm dev
```

Open the application in your browser:

```text
http://localhost:3000
```

# 🔮 Future Improvements

Some potential improvements for Creo include:

* [ ] Persistent canvas history
* [ ] Cursor presence for collaborators
* [ ] User avatars and presence indicators
* [ ] Improved undo/redo synchronization
* [ ] Canvas state persistence
* [ ] WebRTC-based peer-to-peer communication
* [ ] Horizontal scaling of the WebSocket server
* [ ] Redis adapter for distributed Socket.IO rooms
* [ ] Production monitoring and logging

This project is available under the MIT License.
---
**Built with ❤️ while learning real-time systems, collaborative applications, and modern full-stack development.**

<center><img width="50" height="50" alt="image" src="https://github.com/user-attachments/assets/8890741e-d89c-4fb0-9eef-70859a7fede9" /></center><br>

 # Calidraw: Real-Time Collaborative Canvas

A real-time collaborative whiteboard that allows multiple users to join the same room, draw together, and communicate instantly.
Built with modern web technologies and real-time communication to provide a smooth collaborative canvas experience.

## Live Demo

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

## 1. Technical decisions
 
*1. Canvas State Outside React* <br>
&ensp;&ensp;```Canvas interactions are kept separate from frequent React re-renders to maintain a smooth drawing experience.```

*2. Real-Time Sync with WebSockets*<Br>
&ensp;&ensp;```Socket.IO provides persistent connections, allowing canvas actions and messages to be synchronized instantly between users in the``` &ensp;```same room.```

*3. Room-Based Collaboration*<br>
&ensp;&ensp;```Each room maintains its own connected users and real-time events, keeping collaboration isolated and efficient.```

*4. Interactive Canvas with tldraw*<br>
&ensp;&ensp;```tldraw powers the whiteboard experience, providing drawing, selection, resizing, zooming, and panning capabilities.```

*5. Infinite Canvas*<br>
&ensp;&ensp;```The canvas supports smooth panning and zooming, allowing users to navigate a large workspace without changing the underlying canvas data.```

---

## 2. Configure environment variables

Clone the repo, install deps, add a `.env`, run it:
 
```bash
git clone <repo-url>
cd calidraw
pnpm install
```
 
```env
DATABASE_URL=
JWT_SECRET=
CLIENT_URL=http://localhost:3000
```
 
```bash
pnpm dev
```

## License
MIT
 

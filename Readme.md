<div align="center">

# ChatSphere

A full-stack, real-time chat application inspired by WhatsApp.

**[Live Demo](https://chat-sphere-puce.vercel.app/)**

</div>

## Features

- **Messaging:** one-to-one chat with typing indicator, online status, reactions, edit, delete, forward, pin and file sharing
- **Calls:** one-to-one voice and video calls (WebRTC) and group calls (LiveKit)
- **Groups:** group chat, polls, group settings and admin controls
- **Channels:** create, discover and follow channels, with polls and reactions
- **Collaborative documents:** live editing by multiple users (Yjs), with edit and view permissions
- **More:** stories, nearby chat, AI assistant, Google login, light and dark themes

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, React Router |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB (Mongoose) |
| Real-time | Socket.IO, WebRTC, LiveKit, Yjs |
| Testing | Jest |

## Screenshots

### Authentication

Sign up and log in with email, or continue with Google.

<table>
<tr>
<td align="center"><img src="assets/screenshot/register1.png" alt="Register" width="100%"/><br/><sub><b>Register</b></sub></td>
<td align="center"><img src="assets/screenshot/register2.png" alt="Register: next view" width="100%"/><br/><sub><b>Register: next view</b></sub></td>
</tr>
<tr>
<td align="center"><img src="assets/screenshot/login1.png" alt="Login" width="100%"/><br/><sub><b>Login</b></sub></td>
<td align="center"><img src="assets/screenshot/login2.png" alt="Login: next view" width="100%"/><br/><sub><b>Login: next view</b></sub></td>
</tr>
</table>

### One-to-one chat

Real-time messaging powered by Socket.IO.

<table>
<tr>
<td align="center" width="50%"><img src="assets/screenshot/chat1.png" alt="Chat" width="100%"/><br/><sub><b>Chat</b></sub></td>
<td align="center" width="50%"><img src="assets/screenshot/chat2.png" alt="Chat features" width="100%"/><br/><sub><b>Chat features</b></sub></td>
</tr>
</table>

### Voice and video calls

Peer-to-peer calling built with WebRTC.

<table>
<tr>
<td align="center" width="49%"><img src="assets/screenshot/acceptCall.png" alt="Incoming call" width="100%"/><br/><sub><b>Incoming call</b></sub></td>
<td align="center" width="51%"><img src="assets/screenshot/inCall.png" alt="Ongoing call" width="100%"/><br/><sub><b>Ongoing call</b></sub></td>
</tr>
</table>

### Groups

Create groups, chat together and manage group settings.

<table>
<tr>
<td align="center"><img src="assets/screenshot/createGroup.png" alt="Create group" width="100%"/><br/><sub><b>Create group</b></sub></td>
<td align="center"><img src="assets/screenshot/grpup1.png" alt="Group chat" width="100%"/><br/><sub><b>Group chat</b></sub></td>
<td align="center"><img src="assets/screenshot/groupSettings.png" alt="Group settings" width="100%"/><br/><sub><b>Group settings</b></sub></td>
</tr>
</table>

### Channels

Follow channels and receive updates.

<table>
<tr>
<td align="center"><img src="assets/screenshot/channelPage.png" alt="Channel page" width="100%"/><br/><sub><b>Channel page</b></sub></td>
<td align="center"><img src="assets/screenshot/channelSettings.png" alt="Channel settings" width="100%"/><br/><sub><b>Channel settings</b></sub></td>
</tr>
</table>

### Stories and nearby chat

Share stories and connect with people around you.

<table>
<tr>
<td align="center"><img src="assets/screenshot/story.png" alt="Stories" width="100%"/><br/><sub><b>Stories</b></sub></td>
<td align="center"><img src="assets/screenshot/NearByChat.png" alt="Nearby chat" width="100%"/><br/><sub><b>Nearby chat</b></sub></td>
</tr>
</table>

## Project Structure

```
ChatSphere/
├── assets/screenshot/   # README images
├── client/              # Frontend
├── server/              # Backend
└── Readme.md
```

## Getting Started

```bash
git clone https://github.com/Harshwardhan-1/ChatSphere.git
cd ChatSphere
```

### Environment variables

Create `client/.env`:

```dotenv
VITE_BACKEND_URL=http://localhost:5000
VITE_LIVEKIT_URL=wss://your-project.livekit.cloud
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Create `server/.env`:

```dotenv
PORT=5000
FRONTEND_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_jwt_refresh_secret
JWT_EXPIRES_IN=7d
SALT_ROUND=12

LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
```

### Run the app

Start the server:

```bash
cd server && npm install && npm run dev
```

In a second terminal, start the client:

```bash
cd client && npm install && npm run dev
```

## Author

**Harshwardhan Yadav**
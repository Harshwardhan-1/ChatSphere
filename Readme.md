<div align="center">

# ChatSphere

A full-stack, real-time chat application inspired by WhatsApp.

**[Live Demo](https://chatsphere-orcin.vercel.app/)**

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
| Frontend | React, TypeScript
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB (Mongoose) |
| Real-time | Socket.IO, WebRTC, LiveKit, Yjs |
| Tools | Docker Compose, Jest |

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
<td align="center"><img src="assets/screenshot/chat1.png" alt="Chat" width="100%"/><br/><sub><b>Chat</b></sub></td>
<td align="center"><img src="assets/screenshot/chat2.png" alt="Chat features" width="100%"/><br/><sub><b>Chat features</b></sub></td>
</tr>
</table>

### Voice and video calls

Peer-to-peer calling built with WebRTC.

<table>
<tr>
<td align="center"><img src="assets/screenshot/acceptCall.png" alt="Incoming call" width="100%"/><br/><sub><b>Incoming call</b></sub></td>
<td align="center"><img src="assets/screenshot/inCall.png" alt="Ongoing call" width="100%"/><br/><sub><b>Ongoing call</b></sub></td>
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
├── docker-compose.yml
└── Readme.md
```

## Getting Started

```bash
git clone <your-repo-url>
cd ChatSphere
```

Add the required `.env` files in `client/` and `server/`.


```bash
cd server && npm install && npm run dev
```

In a second terminal:

```bash
cd client && npm install && npm run dev
```

## Author

**Harshwardhan Yadav**
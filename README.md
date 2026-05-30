# TaskPing

A task reminder app built with Expo that demonstrates local and remote push notifications.

## App Description

Users create tasks with due dates. The app schedules a local notification 10 minutes before each task is due. A Node/Express backend stores Expo push tokens and can trigger remote push notifications to registered devices.

---

## Notification Types

| Type | Trigger | When |
|------|---------|------|
| Local | Scheduled 10 min before due date | On device, no server needed |
| Remote | Backend POST to `/send-notification` | Server-triggered, hits all or one device |

### Foreground
Received via `addNotificationReceivedListener` — shown as an in-app Alert.

### Background / Closed
System tray notification shown automatically by the OS.

### Tapped
`addNotificationResponseReceivedListener` and `getLastNotificationResponseAsync` (cold start) navigate to the relevant `TaskDetail` screen using the `taskId` in the notification data payload.

---

## Backend

- **Technology**: Node.js + Express
- **Endpoints**:
  - `POST /register-token` — stores an Expo push token (called automatically by the app on launch)
  - `POST /send-notification` — triggers a remote push via Expo's push API (requires `x-api-key` header)
  - `GET /health` — health check

---

## Setup

### 1. Install app dependencies

```bash
npm install
```

### 2. Configure app environment

Copy `.env` and set your backend URL:

```
EXPO_PUBLIC_BACKEND_URL=http://<your-local-ip>:4000
```

Use your machine's local network IP (not `localhost`) so the physical device can reach it.

### 3. Run the Expo app

```bash
npx expo start
```

Scan the QR code with Expo Go on your Android or iOS device.

### 4. Install and run the backend

```bash
cd backend
npm install
cp .env.example .env   # edit API_KEY if needed
npm start
```

Backend runs on `http://localhost:4000`.

---

## Trigger a Remote Notification (Postman / curl)

```bash
curl -X POST http://localhost:4000/send-notification \
  -H "Content-Type: application/json" \
  -H "x-api-key: dev-secret-key" \
  -d '{"title":"Remote Alert","body":"This came from the server."}'
```

Or send to a single device by adding `"token": "ExponentPushToken[...]"` to the body.

---

## Limitations

- Tested on Android physical device. iOS requires a development build (not Expo Go) for push tokens on newer Expo SDK versions.
- Token store is in-memory; tokens are lost on server restart. Replace with a database for production.
- Physical device required for receiving push notifications (emulator will not receive remote pushes).

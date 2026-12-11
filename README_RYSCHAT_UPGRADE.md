# RysChat upgrade package

This package is based on the supplied RysChat Vite + React project. It keeps the existing Firebase Auth setup, Firestore realtime chat structure, and four-tab navigation.

## Included in this code revision

- Cloudinary uploads for image/video messages and stories.
- Voice notes recorded with MediaRecorder, uploaded to Cloudinary, and played in chat.
- Story feed filtered to mutual saved contacts and hidden after 24 hours in the client feed.
- Story documents include an author UID and allowed viewer UID list for Firestore rule enforcement.
- Chat tab starts empty and lists users only after a conversation is started; user search still works.
- Save-contact action saves only the current user's side. A story becomes visible when both users have saved each other.
- WebRTC voice/video call offer-answer and ICE signaling through Firestore, plus call history.
- Existing background asset retained with smooth touch/mouse parallax.

## Before deploying

1. Back up the current GitHub repository.
2. Extract this ZIP and copy the project files into a separate test branch/repository first.
3. Run `npm install`, then `npm run build` locally or in your deployment environment.
4. Review `CLOUDINARY_SETUP.md` and `FIRESTORE_RULES_NOTES.md`.
5. Merge the story/call rules into the existing Firestore rules. Do not replace existing rules without reviewing authentication, user, group, and chat access.
6. Configure a TURN service in the deployment environment using `.env.example`. STUN-only WebRTC cannot guarantee connectivity across all carrier networks.
7. Test with two different Firebase accounts on two separate devices and networks. Check login, chat, photo/video upload, voice notes, mutual contact visibility, story expiry, voice calls, and video calls.

## Important limits

- Cloudinary unsigned presets are public identifiers, not secret credentials. Restrict allowed formats and maximum file size in Cloudinary, monitor usage, and use signed server-side uploads for a public production service.
- Story expiry is filtered by the app after 24 hours. Configure a Firestore TTL policy on `expiresAt` if you also want automatic database cleanup; TTL availability/configuration is managed in Firebase/Google Cloud.
- WebRTC calls need HTTPS and microphone/camera permission. A TURN server is strongly recommended for reliable mobile-to-mobile connections.
- A production build could not be run in the preparation environment because package installation timed out. Run the build check after dependencies install before deploying.

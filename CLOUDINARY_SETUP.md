# RysChat media setup

## Cloudinary

The frontend uses the Cloudinary unsigned upload preset configured in `src/App.jsx`:

- Cloud name: `eeyvi5be`
- Upload preset: `ryschat_media`
- Folder: `ryschat`

Never put the Cloudinary API Secret in frontend code or in a Vite `VITE_` variable. Vite variables are shipped to every browser.

In Cloudinary Console, open Settings → Upload → Upload presets → `ryschat_media` and set restrictive upload options:

- Allowed formats: `jpg,jpeg,png,webp,gif,mp4,webm,mov,ogg,mp3,wav,m4a`
- Maximum file size: 25 MB (or lower if desired)
- Keep overwrite disabled
- Keep unsigned mode only if you accept that the preset identifier is public. Restricting formats/size and monitoring usage is important.

Unsigned upload presets are not private. Anyone who discovers the preset name can attempt uploads against the account. For a public production app, replace browser unsigned uploads with a server-generated signed upload flow and rate limits.

## Firebase

Firebase Auth and Firestore remain the login and realtime database. Media bytes are uploaded to Cloudinary; Firestore stores only the resulting media URL and metadata.

Stories expire from the app's feed after 24 hours. Story visibility is calculated from each account's `savedContacts` list and written to `allowedViewerUids` when the story is posted. The app now subscribes to the current user's own stories and stories where their UID is an allowed viewer.

Important: client-side filtering is not a security boundary. Update Firestore Security Rules to enforce story reads. Merge the following story rules into your existing rules (do not replace your whole ruleset without reviewing chat/auth rules):

```text
match /stories/{storyId} {
  allow create: if request.auth != null
    && request.resource.data.authorUid == request.auth.uid
    && request.resource.data.allowedViewerUids is list;
  allow read: if request.auth != null
    && (resource.data.authorUid == request.auth.uid
      || request.auth.uid in resource.data.allowedViewerUids);
  allow update, delete: if request.auth != null
    && resource.data.authorUid == request.auth.uid;
}
```

Call documents include `callerUid` and `receiverUid`. Merge a matching rule into the existing `/calls/{callId}` rules so only the caller and receiver can read/update their call documents. Keep your existing chat and user rules intact and ensure they require authenticated users.

## Voice and video calls

Calls use browser WebRTC with a public STUN server for initial connectivity. STUN alone cannot guarantee a connection across every carrier NAT/firewall. For reliable mobile-to-mobile calls, configure a TURN provider in the deployment environment using `.env.example` as a template. Do not commit real TURN credentials to GitHub. The site must run on HTTPS and both users must grant microphone/camera permissions.

## Voice notes

Voice notes use the browser MediaRecorder API, upload the recording to Cloudinary, and save its URL as an audio message in Firestore. Browser support and the recording MIME type vary by device.

For calls, the incoming-call listener queries only documents with `receiverUid == request.auth.uid`. A suitable rule shape to merge into the existing calls match is:

```text
match /calls/{callId} {
  allow create: if request.auth != null
    && request.resource.data.callerUid == request.auth.uid;
  allow read, update: if request.auth != null
    && (resource.data.callerUid == request.auth.uid
      || resource.data.receiverUid == request.auth.uid);
  allow delete: if false;
}
```

Test caller and receiver flows with two separate accounts after applying rules.

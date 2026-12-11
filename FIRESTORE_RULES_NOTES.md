# Firebase rules notes for RysChat

Do not replace the project's existing Firestore rules blindly. The app has existing user, group, chat, and call collections. Merge and test rules collection-by-collection.

For stories, the app writes `authorUid` and `allowedViewerUids` and queries only the current user's own stories or stories whose `allowedViewerUids` contains their authenticated UID. Enforce the same policy server-side:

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

For calls, authorize read/write only when `request.auth.uid` equals `callerUid` or `receiverUid`. Existing user/chat rules must also be reviewed before deployment. Never use `allow read, write: if true` in production.

For call signaling/history, the app writes both authenticated UIDs into each call document and listens for incoming calls using `receiverUid == request.auth.uid`. Merge a calls rule like this into the existing ruleset:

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

The user profile documents are currently looked up by username-derived document IDs. Preserve the project's existing user profile rules and validate `request.resource.data.uid == request.auth.uid` for writes where compatible with your existing account migration.

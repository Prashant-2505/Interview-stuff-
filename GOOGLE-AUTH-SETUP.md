# Firebase Google Sign-In & Progress Sync Setup (`learning-hub-c9616`)

Your Firebase configuration (`learning-hub-c9616`) is now wired into `auth-sync.js`, which runs on `index.html` and all 11 course pages with **Firebase Auth (Google Sign-In)**, **Cloud Firestore (per-user progress)**, and **Firebase Analytics**.

## Quick 2-Step Checklist in Firebase Console

### 1. Enable Google Sign-In
1. Open Firebase Console -> project **learning-hub-c9616** -> **Build -> Authentication**.
2. Click **Get started** -> **Sign-in method** -> **Google** -> toggle **Enable** -> select a support email -> **Save**.
3. Go to **Authentication -> Settings -> Authorized domains** -> click **Add domain** and add your deployed site domain (e.g. your Vercel domain). `localhost` is already authorized by default.

### 2. Enable Cloud Firestore + Security Rules
1. Go to **Build -> Firestore Database** -> **Create database** -> choose a region -> **Start in production mode**.
2. Open the **Rules** tab and paste these rules so each signed-in Google user can only read/write their own progress document (`users/{uid}`):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Click **Publish**.

## Done!
Deploy your folder (Vercel, Firebase Hosting, or run locally via `http://localhost`), open `index.html`, and click **Sign in with Google**. Your progress across all 11 courses will sync automatically in Firestore!

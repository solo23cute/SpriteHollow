/* Firebase project config for Sprite Hollow.

   The API key is a public client identifier: every Firebase web app ships it in
   its bundle, and Firestore security rules plus Firebase Auth are what protect
   the data. Nothing here is an admin credential.

   `appId` is the Web app registered in the project, and `webClientId` is the
   OAuth 2.0 Web client ID the native Android account picker exchanges for an ID
   token (Google refuses its JavaScript popup inside a WebView, so the shell runs
   the picker and the page signs into Firebase with the token it returns). */

const FIREBASE_CLOUD = Object.freeze({
  projectId: 'spritehollow',
  apiKey: 'AIzaSyDFSkqQoQRvJXCOTRhHFZT3a-FJL2hPuc0',
  authDomain: 'spritehollow.firebaseapp.com',
  storageBucket: 'spritehollow.firebasestorage.app',
  messagingSenderId: '1035961428970',
  appId: '1:1035961428970:web:93747d84c046cba9ade093',
  webClientId: '1035961428970-mhj3oihdlip8fg8hi1mcgog3i79tndpt.apps.googleusercontent.com',
  sdk: '11.6.0',
});

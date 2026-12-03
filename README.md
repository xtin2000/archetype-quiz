# Archetype Quests

Take the archetype quiz, then find the people you need to complete a real-life quest.

Live at https://xtin2000.github.io/archetype-quiz/

## What is in this folder

| File | What it does |
|---|---|
| index.html | The page and its look |
| app.js | How the app behaves |
| data.js | The 12 archetypes, 24 quiz questions and 12 quest types. Edit this to change the content. |
| backend.js | Talks to Firebase (sign-in and database) |
| firebase-config.js | Settings for the archetype-quests Firebase project |
| firestore.rules | Who can see and change what. Published to Firebase. |
| privacy.html | Privacy policy and community rules |
| ios/ | The iPhone app (Xcode project) that wraps the web app |
| functions/ | Server code that sends iPhone notifications |

## Day to day

- **Reports** land in Firebase console › Firestore Database › Data › reports. Each one says who reported what and why.
- **Removing someone**: Authentication › Users lets you disable an account. Their quests can be deleted in Firestore Database › Data › quests.
- **Changing questions or archetypes**: edit `data.js` and upload it again.
- **Changing the rules**: edit `firestore.rules`, then paste it into Firebase console › Firestore Database › Rules and click Publish.

## iPhone app

The iPhone app is the same web app inside a native shell (Capacitor). To build it on a Mac with Xcode:

1. `npm install`
2. `npm run ios` (copies the web files into the app and opens Xcode)
3. In Xcode, pick your team under Signing & Capabilities and press Run.

After changing any web file, run `npm run ios` again so the app gets the new version.

## Notifications

`functions/` sends a notification when someone asks to join your quest, invites you, or accepts you. It needs an Apple push key:

1. Apple Developer › Keys › create a key with Apple Push Notifications service. Download the .p8 file and note the Key ID and your Team ID.
2. `cd functions && npm install`
3. `npx firebase-tools@15.36.0 functions:secrets:set APNS_KEY` and paste the contents of the .p8 file.
4. `npx firebase-tools@15.36.0 deploy --only functions,firestore:rules` and enter the Key ID and Team ID when asked.

`npm test` inside `functions/` checks the notification text and signing.

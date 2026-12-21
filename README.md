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

The iPhone app is the same web app inside a native shell (Capacitor). It is signed and published through Michael Langmayr's Apple Developer team.

To run it on your own phone from a Mac with Xcode:

1. `npm install`
2. `npm run ios` (copies the web files into the app and opens Xcode)
3. In Xcode, under Signing & Capabilities, pick Michael's team and press Run.

After changing any web file, run `npm run ios` again so the app gets the new version.

## Notifications

`functions/` sends a notification when someone asks to join your quest, invites you, or accepts you. It needs an Apple push key from Michael's team:

1. Apple Developer › Keys › create a key with Apple Push Notifications service. Download the .p8 file (Apple lets you download it only once) and note the Key ID and the team's Team ID.
2. `cd functions && npm install`
3. `npx firebase-tools@15.36.0 functions:secrets:set APNS_KEY` and paste the contents of the .p8 file.
4. `npx firebase-tools@15.36.0 deploy --only functions,firestore:rules` and enter the Key ID and Team ID when asked.
5. Firebase console › Functions should now list onMemberCreated, onMemberUpdated and onInviteCreated.

`npm test` inside `functions/` checks the notification text and signing.

The app's notification setting (`aps-environment` in `App.entitlements`) stays on `development`. Xcode switches it to production when it uploads a build for TestFlight or the App Store. The server tries Apple's production service first and falls back to the testing one, so both kinds of build get notifications.

## TestFlight

One time, in Michael's Apple account:

1. Certificates, Identifiers & Profiles › Identifiers: register `com.xtin2000.archetypequests` with Push Notifications turned on.
2. App Store Connect › Apps › + New App: iOS, "Archetype Quests", that bundle ID, any SKU.

For each test build, on a Mac:

1. Raise the build number (Xcode › App target › General › Build) if this version was uploaded before.
2. `npm run ios`
3. In Xcode, choose "Any iOS Device" as the destination, then Product › Archive.
4. In the Organizer window, Distribute App › App Store Connect › Upload.
5. Wait for Apple's "build processed" email.
6. App Store Connect › TestFlight: add testers. People on Michael's team are internal testers and need no review. Anyone else goes in an external group; the first build for that group goes through Apple's beta review, which asks for what to test, a feedback email, the privacy page link and a demo login.
7. Testers install the TestFlight app and accept the invite.

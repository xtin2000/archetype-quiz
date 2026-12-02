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
| firestore.rules | Who can see and change what. A copy of what is published in Firebase console › Firestore Database › Rules. |

## Day to day

- **Reports** land in Firebase console › Firestore Database › Data › reports. Each one says who reported what and why.
- **Removing someone**: Authentication › Users lets you disable an account. Their quests can be deleted in Firestore Database › Data › quests.
- **Changing questions or archetypes**: edit `data.js` and upload it again.
- **Changing the rules**: edit `firestore.rules`, then paste it into Firebase console › Firestore Database › Rules and click Publish.

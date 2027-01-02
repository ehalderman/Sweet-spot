# The iPhone and Android apps

Cupgrade in the App Store and Google Play is the website in a thin shell ([Capacitor](https://capacitorjs.com) 9). There is no second version of the app: every build takes a fresh copy of the website. So change the app in `../app/`, not here.

| What | Where |
| --- | --- |
| Makes the copy, and takes out what belongs to the website (the word Beta) | `copy-web.mjs` |
| Connects the web app to the phone: messages during a brew, buzzing, screen on, share menu, second copy of the brews, Android's back button | `bridge.js` |
| Checks the copy and the bridge in a normal browser | `test.mjs` |
| The iPhone and iPad app, the Android app | `ios/`, `android/` |
| App id, colours | `capacitor.config.json` |

`www/` is the copy. It is made again each time and never goes in the repository.

## On your own computer

Needs Node 24. `npm install` in the main folder first (for the test browser), then here:

```
npm install
npm run sync      # copy the website and hand it to both projects
npm test          # the checks
npx cap open ios      # Mac with Xcode 27
npx cap open android  # Android Studio
```

## Without a Mac

GitHub does it all:

- **Apps check** runs on every pull request: does the website still work as an app?
- **Apps build** runs when something here changes, or by hand. It builds both apps, opens them on a pretend iPhone, iPad and Android phone, and keeps a picture and an Android app to install.
- **Apps for the stores** only runs by hand. It signs the apps, sends the iPhone app to TestFlight, and leaves the Android file to upload in Play Console. The iPhone part works since 2 January 2027; the Android part is **not tried yet**, it needs the Google account.

The version number is the one of the website (`APPV`). The build number goes up by itself.

## Secrets for the stores

GitHub > Settings > Secrets and variables > Actions. Never in the repository itself, which is public.

| Name | What |
| --- | --- |
| `APPLE_API_KEY`, `APPLE_API_KEY_ID`, `APPLE_API_ISSUER_ID` | App Store Connect > Users and Access > Integrations > App Store Connect API: the text of the `.p8` file, its id, and the issuer id. The role is Admin, because it has to make certificates |
| `APPLE_TEAM_ID` | developer.apple.com > Membership details |
| `ANDROID_UPLOAD_KEY`, `ANDROID_UPLOAD_KEY_PASSWORD` | The upload key as base64, alias `upload`. Google keeps the real key (Play App Signing), so a lost upload key can be replaced |

## Good to know

- The app id `app.cupgrade` can never change after the first upload.
- Brews of people without an account stay where they were made: the website and the app each have their own. An account brings them together.
- Android gives exact times only to apps that may set alarms. We don't ask for that, so a message can come late there.
- `ios/App/App/PrivacyInfo.xcprivacy` has to say the same as the privacy answers in App Store Connect and the Privacy page.

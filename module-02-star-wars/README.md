# Star Wars App - Module 06 Going Offline

Ashlie Wyse - SDEV257

This updates the existing Star Wars app with scrollable lists and swipe-to-modal interactions on Planets, Films, and Spaceships. It preserves API fetching, pagination, search preview, and platform navigation.

## Open the app

- Expo Snack: https://snack.expo.dev/@justmeashlie/sdev257-star-wars---ashlie-wyse
- GitHub: https://github.com/ashliewyse/sdev257-coursework/tree/module-06-going-offline/module-02-star-wars

## Module 06 Assignment 1: Going Offline

ConnectionProvider shares NetInfo status across Planets, Films, and Spaceships. The app checks whether a network link is present (isConnected) and whether the internet is accessible (isInternetReachable). A false value for either shows an accessible warning. Unknown status is not falsely labeled offline; ordinary API errors retain their own Retry message.

A disconnected device shows **You're offline**. A connected network that fails the reachability check shows **Connection unavailable**. Both explain how to reconnect and offer **Check connection**. Connection changes are monitored, and returning from device settings refreshes the status.

On Web, NetInfo probes https://www.swapi.tech/api/ with GET and expects HTTP 200. This checks the app's data service and avoids the false warning caused by probing the Snack runtime root. A failed probe can mean an unavailable data service as well as a network problem; the warning explains both. iOS and Android retain native reachability detection.

Lists pause new requests and abort pending requests when offline. Already-loaded rows and their detail dialogs remain usable for the current app session. Reconnecting automatically retries interrupted or failed pages without discarding earlier pages. Finished pages are not needlessly fetched again. Unopened screens defer their header image until connectivity returns.

This preserves data in memory, not permanent storage. Closing/reloading the app clears loaded lists. Expo Snack itself needs internet to download and launch the app.

Dependency: @react-native-community/netinfo **11.4.1**, bundled with Expo SDK 54. Other package versions remain unchanged.

### Try it

1. Load the app online and open a row's details.
2. Once the app is running, disconnect the test device from both Wi-Fi and mobile data, or set the Web preview to Offline in browser developer tools.
3. Confirm the warning appears, loaded rows remain available, and Load more is paused. An unopened screen should wait for internet instead of showing an empty result.
4. Reconnect. The warning disappears and interrupted/initial requests resume. Load more should still append pages.
5. On a phone, return from network settings to exercise the foreground refresh.

See verification/RESULTS.md for verification evidence and limitations.

## Module 05 Assignment 3: Lazy-loaded image

Every screen now has a space photograph behind its heading. The same star field and spiral galaxy image provides a consistent Star Wars/outer-space theme. Text has a dark overlay and shadow for contrast, and the header uses a minimum height so larger text can expand it.

`components/LazyHeaderImage.js` does not render an Image or provide a network URI until both conditions are true: the screen is focused (`useIsFocused` in App.js), and its header reports a positive width and height in `onLayout`. Both navigators explicitly use `lazy: true`; unopened screens are not mounted in advance. No image prefetch is used. This is actual deferred image loading, in addition to the network request being asynchronous.

Once loading starts, a spinner appears while the title remains readable. Successful images stay mounted when revisiting a screen, allowing the platform's normal caching. An error replaces the spinner with an accessible Retry image button; stale callbacks from an earlier attempt cannot finish or fail a newer retry. Loading the image does not block the list, search input, swipe actions, or animated item dialog.

The remote image is an 800-pixel-wide JPEG (147,149 bytes when verified), served by NASA Science's image service. The app requires that external host to be available; a network error offers Retry rather than substituting unrelated data. No new package dependencies were added.

Image: Digitized Sky Survey Image of Star Field Around M83.
Credit: Digitized Sky Survey (DSS), STScI/AURA, Palomar/Caltech, and UKSTU/AAO.
Source and credit: https://science.nasa.gov/asset/hubble/digitized-sky-survey-image-of-star-field-around-m83/
Image URL: https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2009/11/STScI-01EVT5CN2R8S6WGXG1QJD9XN62.tif?w=800

## Module 05 Assignment 2: Animation

Opening an item-details dialog on Planets, Films, or Spaceships fades the card from transparent to opaque while gently scaling it from 92% to 100% over 240 ms. It works after either a row swipe or an accessible tap. This draws attention to the chosen item without moving the list or delaying Close/Back.

`components/ItemDialog.js` uses core React Native `Animated.Value`, `Animated.timing`, `Animated.View`, and ease-out cubic easing. The native driver handles iOS/Android opacity and transform updates; Web uses the JavaScript driver. The starting value is prepared while hidden and timing starts in `Modal.onShow` so the animation is visible after presentation. Closing cancels an unfinished entrance; reopening replays it.

`AccessibilityInfo` honors Reduce Motion. Unknown settings initially use a still presentation, a live enabled preference immediately reveals the whole card, and stale initial query results cannot override a newer setting event. No new dependencies were installed. The existing Modal fade is replaced by this explicit Animated entrance; the backdrop stays still.

To see the animation, open any screen and swipe or tap a row. Close it and open another row to replay.

## Module 05 Assignment 1

1. Open Planets, Films, or Spaceships. Each screen fetches live SWAPI data.
2. Scroll vertically to see items below the screen.
3. Swipe a row left or right. Completing the swipe opens a native modal displaying that item's text. Films also show their episode, release date, and director.
4. Close the modal to return to the same list position. The row resets so it can be swiped again. Android Back and Web Escape also dismiss the dialog.
5. Use **Load more** on Planets or Spaceships to append the next page; those rows can also be swiped.

Each row is also a labeled button, providing a tap, keyboard, or screen-reader alternative. Long modal content scrolls separately from Close.

## Earlier features

Each screen's search input still displays the submitted term in its own modal. Button and keyboard submission work, blank terms are blocked, and each screen keeps its own query. As specified in Module 04, this preview does not filter the list or make a search request.

Android uses a drawer opened from the hamburger button. iOS and Web use bottom tabs.

## Live data

| Screen | Endpoint | Text displayed |
| --- | --- | --- |
| Planets | https://www.swapi.tech/api/planets | Planet names |
| Films | https://www.swapi.tech/api/films | Titles, episode numbers, release dates, directors |
| Spaceships | https://www.swapi.tech/api/starships | Starship names |

ResourceList uses useEffect, fetch, and useState. It reads results for planets/starships and result/properties for films. Load more follows the API's next URL and deduplicates stable IDs. Loading, empty, and error states are preserved; Retry repeats the failed request without discarding earlier pages. Requests are cancelled on unmount and time out after 20 seconds. Internet access and SWAPI availability are required. No sample records are shipped as application data.

## Files

- App.js: lazy platform navigation, focused-screen detection, and shared image header/layout.
- components/LazyHeaderImage.js: deferred image mounting, load status, and retry.
- components/ResourceList.js: fetching, pagination, bounded ScrollView, and selected item.
- components/SwipeableResourceRow.js: Swipeable, both swipe directions, row reset, and accessible tap alternative.
- components/ItemDialog.js: animated item-text modal, motion preference handling, scrollable content, and Close.
- components/SearchDialog.js: the existing Module 04 search preview.
- theme.js: the shared navy and yellow palette.
- verification/: regression tests and their independent package manifest.

## Run and test

Open the saved Snack with SDK 54 and select Web, iOS, or Android. Expo supplies React and React Native. The root package.json is a Snack dependency manifest, not a standalone Expo CLI project.

This assignment uses the Swipeable export from the existing Gesture Handler 2.28 package. Its API is deprecated in favor of ReanimatedSwipeable in newer projects, but the root export is used here for SDK 54 Snack compatibility: importing the newer component as a separate Snack dependency caused duplicate native-view registration in Expo Go. No dependency versions were upgraded.

To run automated checks locally, open the verification folder, run npm ci, then npm test.

All 46 tests pass: six connection tests, five offline-list tests, ten API/pagination tests, nine search tests, seven swipe/modal tests, four animation tests, and five image tests. React Test Renderer emits a known deprecation notice. Tests use controlled network responses and native rendering adapters; they do not simulate native networking or the gesture engine.

Live Web checks passed for online loading, pagination, offline warning, retained rows/details, deferred loading on an unopened screen, and automatic recovery after reconnecting. Android preview checks passed for loading, drawer navigation, Films data, and swipe-to-open details. iPhone preview checks passed for loading, bottom-tab navigation, Films data, and item details. Physical-device testing has not been performed. See verification/RESULTS.md in GitHub or the ZIP for the detailed record.

## References

- Module 06 Going Offline: https://ivylearn.ivytech.edu/courses/1412233/assignments/24945674
- NetInfo: https://github.com/react-native-netinfo/react-native-netinfo
- SDK 54 package versions: https://github.com/expo/expo/blob/sdk-54/packages/expo/bundledNativeModules.json

- Module 05 Image assignment: https://ivylearn.ivytech.edu/courses/1412233/assignments/24945668
- React Native Image: https://reactnative.dev/docs/0.81/image
- React Navigation useIsFocused: https://reactnavigation.org/docs/use-is-focused/

- Module 05 Animation assignment: https://ivylearn.ivytech.edu/courses/1412233/assignments/24945662
- React Native Animated: https://reactnative.dev/docs/0.81/animated
- React Native AccessibilityInfo: https://reactnative.dev/docs/0.81/accessibilityinfo

- Module 05 assignment: https://ivylearn.ivytech.edu/courses/1412233/assignments/24945657
- Course text: Chapters 23 and 24 (modals, scrolling, and swipeable controls).
- React Native ScrollView: https://reactnative.dev/docs/0.81/scrollview
- React Native Modal: https://reactnative.dev/docs/0.81/modal
- Gesture Handler 2.28 source: https://github.com/software-mansion/react-native-gesture-handler/blob/2.28.0/packages/react-native-gesture-handler/src/components/Swipeable.tsx
- SWAPI documentation: https://swapi.tech/documentation

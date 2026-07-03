# IronProtocol

IronProtocol is a local-first Expo/React Native app for tracking TRT and peptide protocols, dose logs, vial inventory, and syringe draw calculations.

The app opens directly into guest mode by default. Users can create protocols, log doses, use the calculator, and review basic insights without creating an account. Optional account creation is available from inside the app and is intended to help preserve protocols and tracking history on the local device. Cloud sync, backup, multi-device access, and account-based data recovery are not currently implemented.

## Features

- **Dashboard**: Quick view of active protocols, adherence, recent doses, and vial inventory.
- **Protocol Management**: Add, edit, pause, and log TRT or peptide protocols.
- **Vial Tracking**: Track vial strength, BAC water amount, dose size, injections used, injections left, and syringe units per dose.
- **Dose Calculator**: Calculate concentration, draw volume, U-100 syringe units, vial fill level, and shots remaining.
- **Insights**: Review adherence, protocol breakdowns, injection entries, and side effect notes.
- **Guest-First Access**: Use the app immediately without signing in.
- **Optional Account Profile**: Create a local account profile to help preserve protocols and tracking history.
- **Local Persistence**: Store user, protocol, dose, and TRT state locally with Redux Persist and AsyncStorage.

## Tech Stack

- Expo SDK 48
- React Native
- TypeScript
- Redux Toolkit
- Redux Persist
- React Navigation
- Expo MaterialIcons

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install

```bash
npm install --legacy-peer-deps
```

### Run

```bash
npm start
```

Platform shortcuts:

- Web: `npm run web`
- iOS: `npm run ios`
- Android: `npm run android`

## Scripts

```bash
npm run typecheck
npm run lint
npm test
```

## App Flow

1. Open the app directly in guest mode.
2. Add a protocol from the Protocols tab.
3. Choose a compound preset or enter custom details.
4. Set vial tracker values:
   - vial strength in mg
   - BAC water in mL
   - dose used for vial math in mg
5. Log doses as taken or skipped.
6. Review vial quick glance cards on Dashboard and Protocols.
7. Use Calculator for standalone peptide reconstitution math.
8. Optionally create an account profile from the dashboard account prompt.

## Account Direction

Guest mode is the default experience. Account creation is optional and encouraged only as a way to help preserve protocols and tracking history within the current local-first app model.

Future account-related features may include backup, sync, data recovery, or multi-device access. These features are roadmap items only and should not be assumed available in the current app.

## Vial Math

IronProtocol estimates vial inventory from:

```text
concentration = vial strength mg / BAC water mL
draw mL = dose mg / concentration
U-100 syringe units = draw mL * 100
total injections = BAC water mL / draw mL
injections left = total injections - taken dose logs
```

## Medical Disclaimer

IronProtocol is a tracking and calculation tool only. It does not prescribe, recommend, validate, or adjust treatment plans. Users should verify calculations and consult a qualified medical professional.

## Project Structure

```text
src/
|-- App.tsx
|-- navigation/
|   `-- RootNavigator.tsx
|-- redux/
|   |-- protocolSlice.ts
|   |-- store.ts
|   |-- trtSlice.ts
|   `-- userSlice.ts
|-- screens/
|   |-- CalculatorScreen.tsx
|   |-- HealthScreen.tsx
|   |-- HomeScreen.tsx
|   |-- LoginScreen.tsx
|   `-- TRTScreen.tsx
|-- theme.ts
`-- utils/
    |-- id.ts
    `-- vial.ts
```

## Notes

- Data is stored locally on the device/browser.
- The app is currently a local tracker and does not sync to a backend.
- Account creation is optional; guest mode remains fully usable.
- Dosing calculations are for convenience and must be verified independently.

# IronProtocol

IronProtocol is a dark-mode Expo/React Native app for tracking TRT and peptide protocols, dose logs, vial inventory, and syringe draw calculations.

## Features

- **Dashboard**: Quick view of active protocols, adherence, recent doses, and vial inventory.
- **Protocol Management**: Add, edit, pause, and log TRT or peptide protocols.
- **Vial Tracking**: Track vial strength, BAC water amount, dose size, injections used, injections left, and syringe units per dose.
- **Dose Calculator**: Calculate concentration, draw volume, U-100 syringe units, vial fill level, and shots remaining.
- **Insights**: Review adherence, protocol breakdowns, injection entries, and side effect notes.
- **Demo Authentication**: Sign in locally with any email and password.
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

1. Sign in with any email and password in demo mode.
2. Add a protocol from the Protocols tab.
3. Choose a compound preset or enter custom details.
4. Set vial tracker values:
   - vial strength in mg
   - BAC water in mL
   - dose used for vial math in mg
5. Log doses as taken or skipped.
6. Review vial quick glance cards on Dashboard and Protocols.
7. Use Calculator for standalone peptide reconstitution math.

## Vial Math

IronProtocol estimates vial inventory from:

```text
concentration = vial strength mg / BAC water mL
draw mL = dose mg / concentration
U-100 syringe units = draw mL * 100
total injections = BAC water mL / draw mL
injections left = total injections - taken dose logs
```

This is informational only and should not replace clinical, dosing, sterility, or pharmacy guidance.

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
- The app is currently a demo/local tracker and does not sync to a backend.
- Dosing calculations are for convenience and must be verified independently.

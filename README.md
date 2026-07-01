# Peptide - TRT Tracker

A React Native mobile application for tracking testosterone replacement therapy (TRT), peptide protocols, dosages, and health metrics.

## Features

- **Protocol Tracking**: Create peptide/TRT protocols with dose, route, frequency, half-life, and reminders.
- **Dose Timeline**: Log taken or skipped doses with injection site, notes, and side effects.
- **Reconstitution Calculator**: Estimate vial concentration, draw volume, and insulin syringe units.
- **Insights**: View adherence, protocol breakdowns, injection entries, and side effect notes.
- **Demo Authentication**: Sign in locally with any email and password.
- **Local Data Persistence**: Store app data locally with Redux Persist and AsyncStorage.
- **Responsive UI**: Mobile-first screens for iOS, Android, and Expo web.

## Technology Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **State Management**: Redux Toolkit
- **Navigation**: React Navigation
- **Data Persistence**: Redux Persist with AsyncStorage
- **Icons**: Expo MaterialIcons

## Project Structure

```text
src/
|-- App.tsx                 # Main app component
|-- index.tsx               # Entry point
|-- navigation/             # Navigation configuration
|   `-- RootNavigator.tsx   # Root navigation stack
|-- redux/                  # Redux store and slices
|   |-- store.ts            # Redux store configuration
|   |-- userSlice.ts        # User state management
|   |-- trtSlice.ts         # TRT state management
|   `-- protocolSlice.ts    # Protocol and dose log state management
|-- screens/                # Screen components
|   |-- HealthScreen.tsx    # Health metrics screen
|   |-- HomeScreen.tsx      # Home/dashboard screen
|   |-- LoginScreen.tsx     # Login/signup screen
|   `-- TRTScreen.tsx       # Protocol tracking screen
`-- utils/                  # Utility functions
    `-- id.ts               # Local ID helper
```

## Getting Started

### Prerequisites

- Node.js 18 or newer is recommended.
- npm
- Expo CLI through `npx expo` or the local npm scripts.

### Installation

```bash
npm install --legacy-peer-deps
```

### Running The App

```bash
npm start
```

Platform shortcuts:

- iOS: press `i` in the Expo terminal or run `npm run ios`
- Android: press `a` in the Expo terminal or run `npm run android`
- Web: press `w` in the Expo terminal or run `npm run web`

## Available Scripts

- `npm start` - Start the Expo development server.
- `npm run android` - Start Expo for Android.
- `npm run ios` - Start Expo for iOS.
- `npm run web` - Start Expo for web.
- `npm run typecheck` - Run TypeScript without emitting files.
- `npm run lint` - Run ESLint.
- `npm test` - Run Jest. This passes when no tests exist yet.

## Usage

### Login

1. Launch the app.
2. Enter any email and password in demo mode.
3. Create an account or log in.

### Protocol Tracking

1. Navigate to the Protocols tab.
2. Add a protocol with compound, dose, route, frequency, half-life, and reminder time.
3. Log each dose as taken or skipped with site, notes, and side effects.
4. Use the reconstitution calculator to estimate draw volume from vial amount and water volume.

### Health Metrics

1. Navigate to the Insights tab.
2. Review adherence, protocol totals, injection entries, and side effect notes.

## Data Models

### User

```typescript
{
  id: string;
  name: string;
  email: string;
  isAuthenticated: boolean;
}
```

### Protocol Dose Log

```typescript
{
  id: string;
  protocolId: string;
  date: string;
  amount: number;
  unit: 'mg' | 'mcg' | 'IU' | 'units';
  status: 'taken' | 'skipped';
  injectionSite: string;
  notes: string;
  sideEffects: string;
}
```

## Development Guidelines

- Use TypeScript for type safety.
- Keep screens focused and move shared logic into reusable utilities as the app grows.
- Use Redux actions and selectors for state changes and reads.
- Validate user-entered dates and numbers before saving.
- Keep UI spacing, colors, and typography consistent across screens.

## Future Enhancements

- Cloud synchronization
- Advanced analytics and visualizations
- Push notifications for reminders
- Apple Health and Google Fit integrations
- Custom themes
- Data export

## License

This project is provided as-is for personal use.

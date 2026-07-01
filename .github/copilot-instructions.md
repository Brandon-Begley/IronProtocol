# Peptide - TRT Tracker - Custom Development Instructions

## Project Overview

- **Project Type:** React Native mobile app
- **App Name:** Peptide - TRT Tracker
- **Purpose:** Track testosterone replacement therapy (TRT), workouts, dosages, and health metrics
- **Platforms:** iOS, Android, and Expo web

## Project Features

- Demo user authentication and local profiles
- Peptide/TRT protocol tracking with dosage history
- Dose timeline with taken/skipped status, injection site, notes, and side effects
- Reconstitution calculator for vial mixing estimates
- Workout logging and progress tracking
- Health metrics dashboard and analytics
- Local data persistence with Redux Persist and AsyncStorage
- Responsive mobile UI for common device sizes

## Technology Stack

- **Framework:** React Native with Expo
- **Language:** TypeScript
- **State Management:** Redux Toolkit
- **Navigation:** React Navigation with bottom tabs and stack navigation
- **Data Persistence:** Redux Persist with AsyncStorage
- **Icons:** Expo MaterialIcons

## Project Structure

```text
src/
|-- App.tsx                 # Main app component with Redux provider
|-- index.tsx               # Entry point
|-- navigation/             # Navigation configuration
|-- redux/                  # Redux store and slices
|-- screens/                # Home, Login, Protocols, Workout, and Health screens
`-- utils/                  # Utility functions
```

## Development Guidelines

### Code Standards

- Use TypeScript throughout the codebase.
- Follow React Native and Expo conventions.
- Use functional components with React hooks.
- Prefer typed Redux dispatch and selectors.
- Add comments only for non-obvious logic.

### UI/UX

- Maintain consistent spacing, typography, and color usage.
- Keep controls large enough for mobile touch targets.
- Avoid text that can overflow narrow mobile screens.
- Test changes on at least one Expo target when possible.

### State Management

- Keep user, TRT, and workout domains in separate Redux slices.
- Persist the combined root reducer with a clear whitelist.
- Avoid non-serializable values in Redux state.

### Data Models

- Protocol: compound, goal, dose, unit, route, frequency, half-life, reminder, active status
- Dose Log: protocol, date, amount, unit, taken/skipped status, injection site, notes, side effects
- Workout: date, type, duration, exercises, notes

## Getting Started

### Installation

```bash
npm install --legacy-peer-deps
```

### Running The App

- Start dev server: `npm start`
- iOS: `npm run ios`
- Android: `npm run android`
- Web: `npm run web`

### Quality Checks

- `npm run typecheck` - Run TypeScript checks.
- `npm run lint` - Run ESLint.
- `npm test` - Run Jest.

## Future Enhancements

- Cloud synchronization
- Advanced analytics and visualizations
- Push notifications for TRT and workout reminders
- Apple Health and Google Fit integrations
- Customizable themes
- Export data functionality

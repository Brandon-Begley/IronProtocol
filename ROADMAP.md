# IronProtocol Roadmap

IronProtocol is a local-first protocol tracking app. The roadmap prioritizes a useful guest-first experience, safer tracking workflows, and optional account features without assuming backend sync or cloud backup before those systems exist.

## 1. Guest-First UX

- Open directly into the main app without requiring login.
- Keep protocol creation, dose logging, calculator use, and basic insights available in guest mode.
- Present account creation as optional and non-blocking.
- Explain that an account profile can help preserve protocols and tracking history, without promising cloud sync or backup.

## 2. Core Tracker Polish

- Improve protocol entry, editing, and pause/resume flows.
- Keep forms clear, compact, and easy to review before saving.
- Preserve the current local-first Redux Persist storage model.
- Avoid unnecessary rewrites of protocol and dose log state.

## 3. Vial Math Reliability

- Centralize vial and syringe calculations in shared domain utilities.
- Add clearer validation, warnings, and transparent calculation breakdowns.
- Reuse the same math in protocol inventory cards and the standalone calculator.
- Keep calculation output informational and user-verifiable.

## 4. Scheduling And Reminders

- Replace free-text frequency handling with structured schedule data where practical.
- Add due-dose and overdue-dose logic.
- Surface today, upcoming, and missed items without prescribing what a user should take.
- Consider local reminder support only after schedule logic is reliable.

## 5. Inventory System

- Track vial inventory from saved protocol details and dose logs.
- Add low-inventory and empty-inventory warning states.
- Make assumptions visible, including dose size, concentration, used injections, and remaining volume.

## 6. Insights And Adherence

- Improve adherence metrics using expected doses, taken doses, skipped doses, and missed doses.
- Add per-protocol breakdowns and recent-history summaries.
- Keep insights descriptive and tracking-focused, not clinical recommendations.

## 7. Privacy, Backup, And Optional Account Features

- Add privacy controls for hiding sensitive values in shared or public settings.
- Add JSON export/import for local backup once the data shape is stable.
- Explore optional account features such as backup, sync, data recovery, or multi-device access.
- Do not promise cloud sync, backup, recovery, or multi-device support until implemented.

## Medical Disclaimer

IronProtocol is a tracking and calculation tool only. It does not prescribe, recommend, validate, or adjust treatment plans. Users should verify calculations and consult a qualified medical professional.

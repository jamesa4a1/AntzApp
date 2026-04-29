# San Isidro App

Fresh starter for a San Isidro citizen services platform, designed PWA-first and aligned with a FlutterFlow + Firebase workflow.

## What This App Should Do

- Sign residents in with Firebase Authentication before they submit reports.
- Let citizens submit community issues with photos and GPS.
- Show real-time emergency alerts and evacuation updates.
- Provide a portal for permits, tax view, and civil registry requests.
- Give staff a dashboard for queue management and report triage.
- Publish ordinances, biddings, and transparency notices.
- Keep citizen data protected with Firebase Security Rules.

## Recommended Stack

- Frontend: FlutterFlow for rapid UI building, then exported Flutter code for fine-tuning.
- Backend: Firebase Auth, Firestore, Storage, Cloud Functions, and FCM.
- Automation: Cloud Functions for instant department alerts; Make.com for no-code routing if needed.
- Deployment: Firebase Hosting for the web/PWA version.

## System Architecture

1. User opens the PWA in a browser or mobile device.
2. Firebase Auth handles resident sign-in and staff access.
3. Firestore stores live reports, announcements, and user profiles.
4. Storage stores report photos and supporting files.
5. Cloud Functions listens for new reports and sends notifications to the correct department.
6. FCM pushes typhoon and evacuation alerts in real time.

## Firestore Schema

### `users`

- `fullName`: string
- `email`: string
- `phone`: string
- `role`: `resident` | `staff` | `admin`
- `barangay`: string
- `createdAt`: timestamp

### `reports`

- `userId`: string
- `category`: string
- `title`: string
- `description`: string
- `barangay`: string
- `location`: geopoint
- `photoUrls`: array<string>
- `status`: `new` | `in_review` | `assigned` | `resolved`
- `createdAt`: timestamp
- `assignedDepartment`: string
- `photoUrls`: array<string>

### `staffClaims`

- `isStaff`: boolean custom claim on the Firebase Auth token
- `isAdmin`: boolean custom claim on the Firebase Auth token

### `announcements`

- `type`: `alert` | `ordinance` | `bidding` | `service`
- `title`: string
- `message`: string
- `targetBarangay`: string | `all`
- `priority`: `low` | `medium` | `high` | `critical`
- `createdAt`: timestamp

## Automation Logic

### Option A: Cloud Functions

Trigger on new `reports` documents, determine the department from the category, then:

- write an activity log,
- send an FCM push to staff,
- optionally email the assigned office,
- update the report with `assignedDepartment`.

### Option B: Make.com

Watch Firestore or a webhook endpoint, then route new submissions to:

- Google Sheets for tracking,
- Gmail/Outlook for department alerts,
- Slack/Messenger/Telegram if the city wants alternate channels.

## Beginner Setup Flow

1. Create the Firebase project.
2. Enable Authentication, Firestore, Storage, Hosting, and Cloud Messaging.
3. Enable Email/Password authentication and assign staff custom claims for the dashboard.
4. Create collections for `users`, `reports`, and `announcements`.
5. Paste the security rules from `firebase/firestore.rules` and `firebase/storage.rules`.
6. Build the FlutterFlow screens and connect them to Firestore.
7. Export Flutter code and place the home dashboard in `lib/screens/home_screen.dart`.
8. Deploy the web app first so the project stays online without App Store costs.

## Current Starter Files

- `lib/main.dart`
- `lib/app.dart`
- `lib/screens/auth_gate_screen.dart`
- `lib/screens/auth_screen.dart`
- `lib/screens/home_screen.dart`
- `lib/screens/report_form_screen.dart`
- `lib/screens/admin_dashboard_screen.dart`
- `lib/screens/firebase_setup_screen.dart`
- `firebase/firestore.rules`
- `firebase/storage.rules`

# Android Kotlin Device Owner App

This Android app must be provisioned only on company-sold devices before handover using Android Enterprise Device Owner Mode. It is not a hidden app and must not collect unnecessary private data.

## Package

`com.company.phoneinstallment`

## Build

From this directory:

```sh
./gradlew :app:assembleDebug
./gradlew :app:testDebugUnitTest
```

The checked-in `gradlew` is a small shim for environments that already have Gradle installed. Replace it with a generated Gradle wrapper before distributing builds.

## Provisioning

Provision the app as Device Owner before customer handover. For local emulator testing:

```sh
adb shell dpm set-device-owner com.company.phoneinstallment/.admin.DeviceAdmin
```

The device must then be enrolled from the launcher screen with:

- backend base URL
- backend device id
- backend-issued registration token

The registration token is sent to `POST /devices/:id/register-token` as `deviceToken`. After enrollment, the app sends `X-Device-Token` on heartbeat, status, command listing, and command acknowledgement requests.

## Core Components

- `EnrollmentActivity`: shows company identity, explains enrollment, receives backend-issued device id/token, and calls `POST /devices/:id/register-token`.
- `DeviceAdminReceiver`: declares Device Owner policy receiver for Android Enterprise provisioning.
- `HeartbeatWorker`: periodically calls `POST /devices/:id/heartbeat`.
- `StatusSyncWorker`: polls `GET /devices/:id/status` every few minutes when FCM is unavailable.
- `CommandMessagingService`: Firebase Cloud Messaging listener that fetches latest commands.
- `LockScreenActivity`: clear payment/lock screen shown only when backend status is `LOCKED`.
- `PolicyController`: wraps `DevicePolicyManager`, Lock Task Mode allow-listing, and kiosk entry/exit.

## Safe Behavior

- Shows company name and payment message.
- Allows emergency contacts if configured by the company policy.
- Blocks normal use only when the backend says `LOCKED`.
- Exits lock task after an acknowledged `UNLOCK` command or a refreshed `UNLOCKED` status.
- Does not hide, wipe, damage, surveil, bypass user controls, or collect personal data unrelated to the financing contract.

[neet-2028-tracker-apk.zip](https://github.com/user-attachments/files/36593544/neet-2028-tracker-apk.zip)
# NEET 2028 Tracker

A dark-mode Flutter mobile app designed for Class 12 students recovering a Class 11 backlog on the road to **NEET 2028** (May 7, 2028). It tracks syllabus progress using a **70:30 strategy** (70% Class 12, 30% Class 11), highlights prerequisite chapters in a dedicated rescue queue, logs 720-scale mock tests with mistake notes, and saves all data locally with JSON backup support.

## Features

- **Dashboard & Countdown**
  - Live countdown to **May 7, 2028** with a weighted overall progress ring (70% Class 12 / 30% Class 11).
  - Separate progress bars for Class 12 and Class 11 recovery.
  - Quick stats for pending Class 11 prerequisites and best mock score (`/720`).
  - Built-in **70:30 Daily Roadmap**.
- **Syllabus Tracker**
  - Covers **Physics**, **Physical Chemistry**, **Organic Chemistry**, **Inorganic Chemistry**, **Botany**, and **Zoology**.
  - Filterable by subject with Class 11/12 tags and prerequisite markers.
- **Prerequisite Rescue Queue**
  - Dedicated checklist of high-priority Class 11 foundation chapters required to follow Class 12 topics smoothly.
- **Mock Tests & Mistake Log (720 Scale)**
  - Log Physics (`/180`), Chemistry (`/180`), and Biology (`/360`) scores with automatic total calculation.
  - Attach revision and mistake notes to each test.
- **Local Persistence & JSON Backup**
  - Progress and mock logs persist on-device using `shared_preferences`.
  - Built-in **Export / Import JSON** dialog in the top bar for portable backups.

## Download the APK

This repository uses GitHub Actions (`.github/workflows/build_apk.yml`) to compile the Android release APK in the cloud:

1. Open the **Actions** tab in this repository.
2. Select the latest successful **Build Flutter APK** run.
3. Scroll to **Artifacts** and download **`neet-2028-tracker-apk`**.
4. Extract the `.zip` file on your Android device and install `app-release.apk`.

## Project Structure

- `flutter/lib/` — Dart/Flutter source code (`main.dart`) for the mobile app.
- `.github/workflows/build_apk.yml` — Automated GitHub Actions workflow that scaffolds the Flutter project, caches/preinstalls Android NDK `28.2`, injects `flutter/lib/`, adds `shared_preferences`, and builds the release APK.
- `src/`, `index.html`, `package.json`, `vite.config.ts` — Web companion/template files generated alongside the Flutter source.

## Run Locally (Flutter)

If you want to run or modify the Flutter app on your machine:

```bash
flutter create --org com.zaid.neettracker neet_app
rm -rf neet_app/lib/*
cp -r flutter/lib/* neet_app/lib/
cd neet_app
flutter pub add shared_preferences
flutter run

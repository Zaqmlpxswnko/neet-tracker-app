import flutterMainDart from '../../flutter/lib/main.dart?raw';

export const FLUTTER_MAIN_DART = flutterMainDart;

export const PUBSPEC_SNIPPET = `dependencies:
  flutter:
    sdk: flutter
  shared_preferences: ^2.3.2`;

export const CLI_COMMANDS = `# 1. Create a new Flutter project
flutter create neet_2028_tracker
cd neet_2028_tracker

# 2. Add shared_preferences dependency
flutter pub add shared_preferences

# 3. Copy flutter/lib/main.dart into lib/main.dart

# 4. Run on a connected device or emulator
flutter pub get
flutter run

# 5. Build the Android release APK
flutter build apk --release
# Output: build/app/outputs/flutter-apk/app-release.apk`;

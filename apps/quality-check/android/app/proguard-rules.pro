# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# Firebase Crashlytics — WAJIB.
# Tanpa SourceFile,LineNumberTable, mapping file tetap me-restore NAMA kelas/method
# tetapi kolom file menjadi "SourceFile" dan nomor baris menjadi "1".
# Informasi ini hilang permanen dan tidak bisa direkonstruksi di sisi server.
-keepattributes SourceFile,LineNumberTable

# Jaga exception kustom agar class & constructor-nya tidak di-rename.
-keep public class * extends java.lang.Exception

-keep class com.baseapprn.BuildConfig { *; }
-keep class com.chuckerteam.chucker.internal.data.entity.HttpTransaction { *; }

# Gson
-keep,allowobfuscation,allowshrinking class com.google.gson.reflect.TypeToken
-keep,allowobfuscation,allowshrinking class * extends com.google.gson.reflect.TypeToken

# Firebase Cloud Messaging
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }
-dontwarn com.google.firebase.**
-dontwarn com.google.android.gms.**

# DeployPulse / CodePush (OTA) - dipakai via reflection & resource lookup by name
-keep class com.microsoft.codepush.react.** { *; }
-dontwarn com.microsoft.codepush.react.**

# Notifee
-keep class app.notifee.core.** { *; }
-dontwarn app.notifee.core.**
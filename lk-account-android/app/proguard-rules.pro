# LK 계정 — release keep rules

# OkHttp / Okio
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn org.conscrypt.**
-dontwarn org.bouncycastle.**
-dontwarn org.openjsse.**

# ML Kit barcode scanning (bundled model, loaded through reflection in places)
-keep class com.google.mlkit.vision.barcode.** { *; }
-keep class com.google.android.gms.internal.mlkit_vision_barcode.** { *; }
-dontwarn com.google.mlkit.**

# AndroidX Security Crypto
-keep class androidx.security.crypto.** { *; }

# Kotlin metadata used by Compose
-keepattributes RuntimeVisibleAnnotations,AnnotationDefault

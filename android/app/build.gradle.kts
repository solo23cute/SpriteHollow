plugins {
    id("com.android.application")
    id("com.google.gms.google-services")
}

val repoRoot = rootProject.projectDir.parentFile
val wwwDir = rootProject.file("assets/www")
val generatedManifest = layout.buildDirectory.file("generated/manifest/AndroidManifest.xml")

/* android/assets/www is normally filled by android/build.sh; Gradle must refresh
   it too, otherwise a Gradle build would ship whatever the last shell build left. */
val syncWebAssets by tasks.registering(Copy::class) {
    from(repoRoot) {
        include(
            "index.html",
            "styles.css",
            "styles-arcade.css",
            "styles-hollow-home.css",
            "manifest.webmanifest",
            "icon.svg"
        )
    }
    from(repoRoot.resolve("src")) { into("src") }
    into(wwwDir)
}

/* The shell build compiles AndroidManifest.xml directly with aapt2, which needs
   the package attribute; AGP requires that same attribute to be absent and uses
   the namespace instead. Strip it into a generated copy so both builds can share
   one source manifest. */
val prepareManifest by tasks.registering {
    val source = rootProject.file("AndroidManifest.xml")
    inputs.file(source)
    val output = generatedManifest.get().asFile
    outputs.file(output)
    doLast {
        // AGP 9 takes min/target SDK from the DSL and rejects <uses-sdk>, and it
        // rejects the package attribute in favour of the namespace, while aapt2
        // needs both in the shell build. Strip them only in this copy.
        val stripped = source.readText()
            .replace(Regex("""\s*package="[^"]*""""), "")
            .replace(Regex("""\s*<uses-sdk[^>]*/>"""), "")
        output.parentFile.mkdirs()
        output.writeText(stripped)
    }
}

/* Both generated inputs have to exist before AGP validates the tasks that read
   them, so wire the dependencies rather than relying on task ordering. */
tasks.matching { it.name.matches(Regex("process.*MainManifest")) }.configureEach {
    dependsOn(prepareManifest)
}
/* Anything that merges, packages or inspects assets must run after the copy,
   including AGP 9's lower-case lintVital tasks, which Gradle validates for an
   implicit dependency on the asset folder. */
tasks.matching {
    it.name != "syncWebAssets" &&
        (it.name.contains("asset", ignoreCase = true) || it.name.contains("lint", ignoreCase = true))
}.configureEach {
    dependsOn(syncWebAssets)
}

android {
    namespace = "com.spritehollow.game"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.spritehollow.game"
        minSdk = 26
        targetSdk = 34
        versionCode = 186
        versionName = "4.9.58"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_1_8
        targetCompatibility = JavaVersion.VERSION_1_8
    }

    sourceSets.getByName("main") {
        manifest.srcFile(generatedManifest)
        java.srcDirs("../src")
        res.srcDirs("../res")
        assets.srcDirs("../assets")
    }

    signingConfigs {
        create("hollow") {
            // Same defaults as android/build.sh: the shipping APK is signed with
            // android/debug.keystore under alias spritehollow, so an in-place
            // update keeps working. KEYSTORE / KEYPASS / KS_ALIAS override both.
            storeFile = rootProject.file(System.getenv("KEYSTORE") ?: "debug.keystore")
            storePassword = System.getenv("KEYPASS") ?: "spritehollow"
            keyAlias = System.getenv("KS_ALIAS") ?: "spritehollow"
            keyPassword = System.getenv("KEYPASS") ?: "spritehollow"
        }
    }

    buildTypes {
        getByName("release") {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("hollow")
        }
        getByName("debug") {
            signingConfig = signingConfigs.getByName("hollow")
        }
    }

    lint {
        abortOnError = false
    }
}

dependencies {
    implementation(platform("com.google.firebase:firebase-bom:35.1.0"))
    implementation("com.google.firebase:firebase-auth")
    // Native Google sign-in for the WebView shell, which Google's JS popup refuses.
    implementation("com.google.android.gms:play-services-auth:21.2.0")
}

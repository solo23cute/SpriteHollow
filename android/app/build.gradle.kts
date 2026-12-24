import java.io.File
import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.util.Locale
import java.util.Properties
import java.util.zip.ZipFile

plugins {
    id("com.android.application")
}

val repoRoot = rootProject.projectDir.parentFile
val releaseKeyProperties = Properties().apply {
    val file = rootProject.file("release-key.properties")
    if (file.isFile) file.inputStream().use { load(it) }
}

fun envValue(name: String): String? =
    System.getenv(name)?.trim()?.takeIf { it.isNotEmpty() }

fun releaseProperty(name: String): String? =
    releaseKeyProperties.getProperty(name)?.trim()?.takeIf { it.isNotEmpty() }

val wwwDir = rootProject.file("assets/www")
val generatedManifest = layout.buildDirectory.file("generated/manifest/AndroidManifest.xml")
val shrinkScript = rootProject.file("shrink-lumi-assets.py")
val apkSizeReportScript = rootProject.file("apk_size_report.py")
val webAssetsStamp = layout.buildDirectory.file("generated/web-assets-source.sha256")

/* Keep this in step with the files syncWebAssets copies and the trimming it
   performs. A revision bump invalidates an otherwise matching staged tree. */
val webAssetSyncRevision = "sprite-hollow-web-assets-v5"
/* Build metadata for the brand audit, excluded from the bundle and the stamp. */
val brandMetadata = setOf(
    "assets/brand/manifest.json",
    "assets/brand/palette.json"
)
val webAssetRootFiles = listOf(
    "index.html",
    "atlas.html",
    "wiki.html",
    "native-breeds.html",
    "cosmos.html",
    "codex.html",
    "hollowdex.html",
    "puffledex.html",
    "styles.css",
    "styles-arcade.css",
    "styles-hollow-home.css",
    "styles-spirit-ui.css",
    "styles-kingdom.css",
    "styles-puffle-book.css",
    "styles-sprite-puffles.css",
    "icon.png",
    "favicon.ico"
)

fun webAssetsFingerprint(): String {
    val digest = MessageDigest.getInstance("SHA-256")
    fun update(value: String) {
        digest.update(value.toByteArray(StandardCharsets.UTF_8))
        digest.update(0.toByte())
    }
    fun addFile(file: File) {
        val relative = repoRoot.toPath().relativize(file.toPath()).toString().replace('\\', '/')
        update(relative)
        update(file.length().toString())
        file.inputStream().buffered().use { input ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
                val count = input.read(buffer)
                if (count < 0) break
                digest.update(buffer, 0, count)
            }
        }
    }
    fun addTree(dir: File, skip: (File) -> Boolean = { false }) {
        if (!dir.isDirectory) return
        dir.walkTopDown()
            .filter { it.isFile && !skip(it) }
            .sortedBy { repoRoot.toPath().relativize(it.toPath()).toString() }
            .forEach { addFile(it) }
    }

    update(webAssetSyncRevision)
    webAssetRootFiles.sorted().forEach { addFile(repoRoot.resolve(it)) }
    addTree(repoRoot.resolve("src"))
    addTree(repoRoot.resolve("assets")) { file ->
        val relative = repoRoot.toPath().relativize(file.toPath()).toString().replace('\\', '/')
        relative.startsWith("assets/lumi/hi/") || relative in brandMetadata
    }
    addTree(repoRoot.resolve("freebuff"))
    addFile(shrinkScript)
    return digest.digest().joinToString("") { "%02x".format(it.toInt() and 0xff) }
}

/* android/assets/www is normally filled by android/build.sh; Gradle must refresh
   it too, otherwise a Gradle build would ship whatever the last shell build left. */
val syncWebAssets by tasks.registering(Sync::class) {
    /* Sync mirrors the generated tree, so a removed source file or a leftover
       512px pack cannot survive into the APK. Force execution: Gradle can
       otherwise call the task up-to-date even when an extra file was added
       directly to www. */
    inputs.file(shrinkScript)
    outputs.upToDateWhen { false }
    doFirst {
        /* Atlas is generated and tracked. Fail here, with a readable message,
           instead of letting the fingerprint below open a missing file and
           report a FileNotFoundException from deep inside Gradle. */
        val atlas = repoRoot.resolve("atlas.html")
        if (!atlas.isFile || atlas.length() < 50_000L) {
            throw GradleException(
                "atlas.html is missing or truncated. Generate it with " +
                    "`python tools/build-atlas.py`, then rebuild. Nothing was packaged."
            )
        }
        /* A failed copy or trim must not leave an older "fresh" stamp behind. */
        webAssetsStamp.get().asFile.delete()
    }
    from(repoRoot) {
        include(*webAssetRootFiles.toTypedArray())
    }
    /* The WebView boots the src/boot bundles, and those already carry every
       module minified. Staging the raw sources too spent ~1.7 MiB of the 3 MiB
       JavaScript budget on a duplicate aapt cannot dedupe, so only boot/ and
       lumi-hi.js (rewritten below for the 128px kit) are mirrored. */
    from(repoRoot.resolve("src")) {
        into("src")
        exclude("**/*.js")
    }
    from(repoRoot.resolve("src/boot")) { into("src/boot") }
    from(repoRoot.resolve("src/lumi-hi.js")) { into("src") }
    /* The Everything Vault page loads its breed and cosmetic tables as a plain
       script, so that one src module ships beside the bundles. */
    from(repoRoot.resolve("src/codex-breeds.js")) { into("src") }
    /* The Hollowdex Monarch block loads the shared printed spec directly. */
    from(repoRoot.resolve("src/monarch-record.js")) { into("src") }
    /* The Hollowdex loads the shared pulse scroll/motion helper directly. */
    from(repoRoot.resolve("src/pulse-ui.js")) { into("src") }
    /* Sprite Puffles is lazy-loaded from Collection, so its three modules ship
       beside the boot bundles instead of inside them. */
    from(repoRoot.resolve("src/sprite-puffles-data.js")) { into("src") }
    from(repoRoot.resolve("src/sprite-puffles-art.js")) { into("src") }
    from(repoRoot.resolve("src/screens/sprite-puffles.js")) { into("src/screens") }
    /* The Puffle Dex page loads the Puffle Book catalogue and its art directly. */
    from(repoRoot.resolve("src/puffle-book-data.js")) { into("src") }
    from(repoRoot.resolve("src/puffle-book-art.js")) { into("src") }
    /* The Hollowdex and Everything Vault pages load the game's sprite renderer
       from this generated bundle. */
    from(repoRoot.resolve("src/native-portrait.min.js")) { into("src") }
    /* Shipped art and atlas data live in assets/; the WebView only loads files
       under www/, so the folder is mirrored there like android/build.sh does. */
    if (repoRoot.resolve("assets").isDirectory) {
        from(repoRoot.resolve("assets")) {
            into("assets")
            /* shrink-lumi-assets.py writes .<name>.tmp.webp beside its target.
               OneDrive can keep such a scratch file alive after the tool exits,
               and staging it makes the next Sync fail to delete a file it owns
               in a folder it watches. They are never loaded, so never ship one. */
            exclude("**/*.tmp.*")
            /* The generated 512px pack is a local build output (gitignored); it
               alone is ~750 MB, which turned the release APK into a 1 GB
               download. The game falls back to the kit sheets without it. */
            exclude("lumi/hi/**")
            /* The brand audit's bookkeeping - every asset's hash and the derived
               palette - is build metadata. The WebView never reads it, so it has
               no business in the shipped bundle. */
            exclude("brand/manifest.json")
            exclude("brand/palette.json")
        }
    }
    /* The master atlas and its config sit under freebuff/assets/sprite-hollow,
       so that folder is mirrored too. */
    if (repoRoot.resolve("freebuff").isDirectory) {
        from(repoRoot.resolve("freebuff")) { into("freebuff") }
    }
    into(wwwDir)
    doLast {
        /* The 512px pack is excluded above, so the packaged app must not ask for
           it; keeping the slot list would 404 stage art on tablet-width
           screens. Emptying it sends those sprites to the 128px kit sheets. */
        val hiManifest = wwwDir.resolve("src/lumi-hi.js")
        if (hiManifest.isFile) {
            hiManifest.writeText("window.LUMI_HI_SLOTS = [];\nwindow.LUMI_MIN_TIER = 128;\nwindow.LUMI_KIT_EXT = 'webp';\n")
        }
        /* The boot bundle inlines the old lumi-hi and lumi-assets scripts, so
           rewriting src/lumi-hi.js alone leaves the baked kit paths on .png
           while shrink-lumi-assets.py has already deleted those originals.
           Set the format before the bundle runs. */
        val index = wwwDir.resolve("index.html")
        if (index.isFile) {
            var html = index.readText()
            if (!html.contains("window.LUMI_KIT_EXT='webp'")) {
                val marker = "<script src=\"src/boot/core.min.js"
                html = html.replace(
                    marker,
                    "<script>window.LUMI_KIT_EXT='webp';window.LUMI_HI_SLOTS=[];window.LUMI_MIN_TIER=128;</script>\n<script src=\"src/boot/core.min.js"
                )
                index.writeText(html)
            }
        }

        /* This is part of the Gradle task, not a caller-supplied shell step:
           a direct :app:assembleRelease must package the same trimmed tree as
           android/gradle-build.sh. Without this, the source-art sheets add
           roughly 110 MB to the APK. */
        val lumi = wwwDir.resolve("assets/lumi")
        val result = providers.exec {
            commandLine(System.getenv("PYTHON") ?: "python", shrinkScript.absolutePath, lumi.absolutePath)
        }.result.get()
        result.assertNormalExitValue()
        logger.lifecycle("Trimmed packaged Lumi assets")

        val stamp = webAssetsStamp.get().asFile
        stamp.parentFile.mkdirs()
        stamp.writeText(webAssetsFingerprint() + "\n")
        logger.lifecycle("Staged web assets match the current source fingerprint")
    }
}

/* syncWebAssets is forced, but callers can still exclude it with -x. The stamp
   is written only after a successful copy and trim, so a later source change
   makes an old staged android/assets/www fail this independent check. */
val verifyWebAssetsFresh = tasks.register("verifyWebAssetsFresh") {
    group = "verification"
    description = "Fails when android/assets/www was not synced from the current web sources."
    mustRunAfter(syncWebAssets)
    outputs.upToDateWhen { false }
    doLast {
        val stamp = webAssetsStamp.get().asFile
        if (!stamp.isFile) {
            throw GradleException(
                "No web-asset freshness stamp. Run :app:syncWebAssets without -x before packaging."
            )
        }
        val recorded = stamp.readText().trim()
        val current = webAssetsFingerprint()
        if (recorded != current) {
            throw GradleException(
                "android/assets/www is stale: the web sources changed after the last sync. " +
                    "Run :app:syncWebAssets without -x before packaging."
            )
        }
        logger.lifecycle("Web assets are fresh (source fingerprint verified)")
    }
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
    it.name != "syncWebAssets" && it.name != "verifyWebAssetsFresh" &&
        (it.name.contains("asset", ignoreCase = true) || it.name.contains("lint", ignoreCase = true))
}.configureEach {
    dependsOn(syncWebAssets)
}

/* Release signing must never fall back to android/debug.keystore. The APK and
   the Play bundle use different real keys: the APK keeps the release key that
   existing installs update against, while the bundle uses the Play upload key.
   Both are checked before Gradle can package anything. */
val requestedReleaseTasks = gradle.startParameter.taskNames.map { it.substringAfterLast(':') }
val releasesBundle = requestedReleaseTasks.any {
    it == "bundleRelease" || it == "packageReleaseBundle"
}
val releasesApk = requestedReleaseTasks.any {
    it == "assembleRelease" || it == "packageRelease" || it == "verifyReleaseArtifact"
}
if (releasesBundle && releasesApk) {
    throw GradleException(
        "Run assembleRelease and bundleRelease in separate Gradle invocations: " +
            "the APK uses the release key and the Play bundle uses the upload key."
    )
}

val debugKeystore = rootProject.file("debug.keystore")
val explicitKeystore = envValue("KEYSTORE")?.let { rootProject.file(it) }
val releaseKeystore = explicitKeystore ?: rootProject.file("release.keystore")
val uploadKeystore = explicitKeystore ?: repoRoot.resolve(".artifacts/keys/spritehollow-upload.jks")
val uploadPasswordFile = repoRoot.resolve(".artifacts/keys/spritehollow-upload.txt")
val selectedReleaseKeystore = if (releasesBundle) uploadKeystore else releaseKeystore
val selectedReleaseStorePassword = envValue("KEYPASS") ?: when {
    explicitKeystore != null -> null
    releasesBundle -> uploadPasswordFile.takeIf { it.isFile }?.readText()?.trim()
    else -> releaseProperty("storePassword")
}
val selectedReleaseAlias = envValue("KS_ALIAS") ?: when {
    explicitKeystore != null -> null
    releasesBundle -> "hollow-upload"
    else -> releaseProperty("keyAlias")
}
val selectedReleaseKeyPassword = envValue("KEYPASS") ?: when {
    releasesBundle -> selectedReleaseStorePassword
    else -> releaseProperty("keyPassword") ?: selectedReleaseStorePassword
}

fun releaseSigningProblem(): String? {
    val artifact = if (releasesBundle) "Play bundle" else "release APK"
    if (!selectedReleaseKeystore.isFile) {
        return "Release signing for the $artifact requires a real keystore at " +
            "${selectedReleaseKeystore.path}. Set KEYSTORE, or restore the signing material. " +
            "The build will not fall back to android/debug.keystore."
    }
    if (selectedReleaseKeystore.canonicalFile == debugKeystore.canonicalFile) {
        return "Refusing to sign the $artifact with android/debug.keystore. " +
            "Use the real release or Play upload key."
    }
    if (selectedReleaseStorePassword.isNullOrBlank()) {
        return "Release signing for the $artifact has no store password. Set KEYPASS."
    }
    if (selectedReleaseAlias.isNullOrBlank()) {
        return "Release signing for the $artifact has no key alias. Set KS_ALIAS."
    }
    if (selectedReleaseKeyPassword.isNullOrBlank()) {
        return "Release signing for the $artifact has no key password. Set KEYPASS."
    }
    return null
}

val releaseSigningReady = releaseSigningProblem() == null
if ((releasesBundle || releasesApk) && !releaseSigningReady) {
    throw GradleException(releaseSigningProblem()!!)
}

val verifyReleaseSigning = tasks.register("verifyReleaseSigning") {
    group = "verification"
    description = "Fails unless the requested release artifact has a real signing key."
    outputs.upToDateWhen { false }
    doLast {
        releaseSigningProblem()?.let { throw GradleException(it) }
        logger.lifecycle(
            "Release signing key: ${selectedReleaseKeystore.name} (alias ${selectedReleaseAlias})"
        )
    }
}

/* Release packaging must wait for the signing check, including builds requested
   through a lifecycle task such as `build` where the task name is not visible. */
tasks.matching {
    it.name == "preReleaseBuild" || it.name == "validateSigningRelease" ||
        it.name == "packageRelease" || it.name == "packageReleaseBundle"
}.configureEach {
    dependsOn(verifyReleaseSigning)
}

android {
    namespace = "com.spritehollow.game"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.spritehollow.game"
        // minSdk 24 (Android 7) for lower-end/older devices; Android 9 is API 28,
        // 15 is API 35 and 16 is API 36 (targetSdk). Notification channels are
        // guarded to API 26+ in NotifyBridge, and a legacy launcher icon ships
        // in mipmap-anydpi for pre-adaptive-icon devices.
        minSdk = 24
        targetSdk = 36
        versionCode = 225
        versionName = "4.9.97"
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
        /* Debug builds keep the local debug key. It is never selected for a
           release artifact; verifyReleaseSigning rejects it if KEYSTORE points
           here. */
        create("hollow") {
            storeFile = debugKeystore
            storePassword = "spritehollow"
            keyAlias = "spritehollow"
            keyPassword = "spritehollow"
        }
        if (releaseSigningReady) {
            create("release") {
                storeFile = selectedReleaseKeystore
                storePassword = selectedReleaseStorePassword
                keyAlias = selectedReleaseAlias
                keyPassword = selectedReleaseKeyPassword
            }
        }
    }

    buildTypes {
        getByName("release") {
            isMinifyEnabled = false
            signingConfig = if (releaseSigningReady) signingConfigs.getByName("release") else null
        }
        getByName("debug") {
            signingConfig = signingConfigs.getByName("hollow")
        }
    }

    lint {
        abortOnError = false
    }
}

private fun ByteArray.containsBytes(needle: ByteArray): Boolean {
    if (needle.isEmpty()) return true
    for (start in 0..(size - needle.size)) {
        var match = true
        for (offset in needle.indices) {
            if (this[start + offset] != needle[offset]) {
                match = false
                break
            }
        }
        if (match) return true
    }
    return false
}

/* A Gradle build must fail before it can be treated as a release if it is
   oversized, packages untrimmed Lumi assets, or packages the aapt2-only
   fallback AuthBridge. verifyWebAssetsFresh separately proves the staged www
   tree was produced from the current sources, including when syncWebAssets was
   excluded with -x. */
val releaseApkMaxBytes = 160L * 1024 * 1024

val releaseSizeReport = tasks.register("releaseSizeReport") {
    group = "verification"
    description = "Prints per-category APK size budgets and fails when one is exceeded."
    dependsOn("packageRelease")

    val apk = layout.buildDirectory.file("outputs/apk/release/app-release.apk")
    inputs.file(apk)
    outputs.upToDateWhen { false }

    doLast {
        val file = apk.get().asFile
        if (!file.isFile) {
            throw GradleException("Release APK not found at ${file.path}")
        }
        val reportFile = layout.buildDirectory.file("reports/release-size.txt").get().asFile
        val result = providers.exec {
            commandLine(
                System.getenv("PYTHON") ?: "python",
                apkSizeReportScript.absolutePath,
                file.absolutePath,
                "--max-bytes", releaseApkMaxBytes.toString(),
                "--report", reportFile.absolutePath
            )
        }.result.get()
        if (reportFile.isFile) logger.lifecycle(reportFile.readText().trim())
        if (result.exitValue != 0) {
            throw GradleException("Release APK size budgets failed; see the report above.")
        }
    }
}

val verifyReleaseArtifact = tasks.register("verifyReleaseArtifact") {
    group = "verification"
    description = "Fails if the release APK is oversized, untrimmed, or packages the fallback AuthBridge."
    dependsOn("packageRelease", verifyWebAssetsFresh, releaseSizeReport)

    val apk = layout.buildDirectory.file("outputs/apk/release/app-release.apk")
    inputs.file(apk)
    outputs.upToDateWhen { false }

    doLast {
        val file = apk.get().asFile
        if (!file.isFile) {
            throw GradleException("Release APK not found at ${file.path}")
        }
        if (file.length() > releaseApkMaxBytes) {
            throw GradleException(
                "Release APK is ${String.format(Locale.US, "%.1f", file.length() / (1024.0 * 1024.0))} MiB, " +
                    "over the 160 MiB cap; the packaged www tree was not trimmed. Nothing is releasable."
            )
        }

        val fallback = "Google sign-in is not included in this fallback build.".toByteArray(Charsets.UTF_8)
        val realBridge = "Lcom/google/android/gms/auth/api/signin/GoogleSignIn;".toByteArray(Charsets.UTF_8)
        val lumiPrefix = "assets/www/assets/lumi/"
        // Keep in sync with KEEP_ART in android/shrink-lumi-assets.py.
        val keptArt = setOf("art/puffle-elemental-atlas.png", "art/puffle-master-sheet-64.png")
        val trimViolations = mutableListOf<String>()
        var fallbackFound = false
        var realBridgeFound = false
        var hiManifestOk = true
        var indexWebpOk = false
        var kitSheetsWebp = 0
        var kitThumbsWebp = 0
        var dexCount = 0

        ZipFile(file).use { zip ->
            val entries = zip.entries()
            while (entries.hasMoreElements()) {
                val entry = entries.nextElement()
                val name = entry.name
                if (name.startsWith(lumiPrefix)) {
                    val rel = name.removePrefix(lumiPrefix)
                    val first = rel.substringBefore('/')
                    if (first.endsWith("_lumi") || first == "hi" ||
                        rel == "preview.png" || rel == "sheet-contact.png" ||
                        rel.endsWith("sheet@64.png") || rel.endsWith("sheet@32.png") ||
                        (rel.startsWith("art/") && rel != "art/" && rel !in keptArt)
                    ) {
                        trimViolations += name
                    }
                    if (rel.startsWith("kits/")) {
                        val kitParts = rel.split('/')
                        if (kitParts.size == 3) {
                            when (kitParts[2]) {
                                "sheet.png", "thumb.png" -> trimViolations += name
                                "sheet.webp" -> kitSheetsWebp++
                                "thumb.webp" -> kitThumbsWebp++
                            }
                        }
                    }
                }
                if (name == "assets/www/index.html") {
                    val text = zip.getInputStream(entry).use { it.readBytes().toString(Charsets.UTF_8) }
                    indexWebpOk = text.contains("window.LUMI_KIT_EXT='webp'")
                }
                if (!name.startsWith("classes") || !name.endsWith(".dex")) continue
                dexCount++
                val bytes = zip.getInputStream(entry).use { it.readBytes() }
                if (bytes.containsBytes(fallback)) fallbackFound = true
                if (bytes.containsBytes(realBridge)) realBridgeFound = true
            }

            val hiManifest = zip.getEntry("assets/www/src/lumi-hi.js")
            if (hiManifest != null) {
                val text = zip.getInputStream(hiManifest).use { it.readBytes().toString(Charsets.UTF_8) }
                hiManifestOk = text.contains("window.LUMI_HI_SLOTS = [];") &&
                    text.contains("window.LUMI_KIT_EXT = 'webp';")
            }
        }

        if (kitSheetsWebp != 84 || kitThumbsWebp != 84) {
            throw GradleException(
                "Release APK must contain 84 lossless WebP kit sheets and 84 thumbs; " +
                    "found ${kitSheetsWebp} sheets and ${kitThumbsWebp} thumbs. " +
                    "Run :app:syncWebAssets so android/shrink-lumi-assets.py converts them."
            )
        }
        if (trimViolations.isNotEmpty()) {
            throw GradleException(
                "Release APK contains ${trimViolations.size} untrimmed Lumi asset(s): " +
                    "${trimViolations.take(5).joinToString()}. Run :app:syncWebAssets without -x so " +
                    "android/shrink-lumi-assets.py trims the staged www tree."
            )
        }
        if (!hiManifestOk || !indexWebpOk) {
            throw GradleException(
                "Release APK still asks for PNG or 512px Lumi art; syncWebAssets did not rewrite " +
                    "assets/www/src/lumi-hi.js and assets/www/index.html."
            )
        }
        if (dexCount == 0) {
            throw GradleException("Release APK has no classes*.dex; cannot verify AuthBridge")
        }
        if (fallbackFound) {
            throw GradleException(
                "Release APK contains the fallback AuthBridge; Gradle packaged " +
                    "android/fallback-src instead of android/src"
            )
        }
        if (!realBridgeFound) {
            throw GradleException(
                "Release APK is missing the real Google sign-in bridge " +
                    "(com.google.android.gms.auth.api.signin.GoogleSignIn)"
            )
        }
        logger.lifecycle(
            "Release artifact OK: %.1f MiB, trimmed lossless WebP Lumi assets, real AuthBridge present (%d dex file(s))"
                .format(Locale.US, file.length() / (1024.0 * 1024.0), dexCount)
        )
    }
}

tasks.matching { it.name == "assembleRelease" }.configureEach {
    dependsOn(verifyReleaseArtifact)
}

dependencies {
    /* Native Google sign-in for the WebView shell, which Google's JS popup
       refuses. This is the only native dependency the shell uses: AuthBridge
       hands the Google ID token to the page, and the page exchanges it
       for a Firebase session with the Firebase web SDK, so no Firebase Android
       artifact (and no google-services plugin) belongs here. */
    implementation("com.google.android.gms:play-services-auth:21.2.0")
}

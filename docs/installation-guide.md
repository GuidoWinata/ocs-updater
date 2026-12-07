# Windows installation validation

This is a development migration build. Use a disposable Windows x64 VM or mini PC with synthetic student data. Preserve the legacy Go installation until desktop parity passes.

Build NSIS using `bun run build:desktop`. The Tauri configuration specifies `offlineInstaller` for WebView2 and current-user installation. NSIS hooks create Desktop and Start Menu shortcuts. Persistent data belongs to Tauri `app_local_data_dir()` for `school.oneclick.ocs`, outside installed binaries. Uninstall hooks do not delete it.

On the test PC disconnect internet, run the generated setup, launch One Click School from its shortcut and verify a native window. No developer runtime should be installed. Use the checklist in [desktop validation](desktop-validation.md). Offline WebView2 installation on a clean system has not been tested. Do not infer that result from the configuration alone.

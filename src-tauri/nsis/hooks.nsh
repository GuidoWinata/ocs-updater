!macro OcsInstallerMutex
  ; Keep the mutex handle alive until the installer/uninstaller process exits.
  Push $0
  Push $1
  System::Call 'kernel32::CreateMutexW(p 0, i 0, w "Local\OneClickSchoolInstaller") p.r0 ?e'
  Pop $1
  ${If} $0 == 0
  ${OrIf} $1 == 183
    SetErrorLevel 1
    IfSilent +2 0
    MessageBox MB_ICONSTOP "Instalasi OCS lain sedang berjalan."
    Abort
  ${EndIf}
  Pop $1
  Pop $0
!macroend

!ifdef OCS_LIGHTWEIGHT
  !define OCS_LIGHT_ARG "-Lightweight"
!else
  !define OCS_LIGHT_ARG ""
!endif

!macro OcsGuard MODE
  Push $0
  Push $1
  InitPluginsDir
  File /oname=$PLUGINSDIR\ocs-installer-guard.ps1 "${TAURIDIR}\nsis\installer-guard.ps1"
  nsExec::ExecToStack /TIMEOUT=120000 '"$SYSDIR\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "$PLUGINSDIR\ocs-installer-guard.ps1" -Mode ${MODE} -InstallDir "$INSTDIR" -Manifest "$PLUGINSDIR\ocs-payload.json" -RequireWebView2 ${OCS_LIGHT_ARG}'
  Pop $0
  Pop $1
  ${If} $0 != 0
    DetailPrint "OCS installer guard failed: $1"
    SetErrorLevel 1
    IfSilent +2 0
    MessageBox MB_ICONSTOP "Instalasi OCS dihentikan untuk melindungi data.$\r$\n$1$\r$\nPeriksa log installer atau jalankan ulang installer setelah OCS ditutup."
    Abort
  ${EndIf}
  Pop $1
  Pop $0
!macroend

!macro NSIS_HOOK_PREINSTALL
  !ifdef OCS_LIGHTWEIGHT
    ; Also enforce the update-only rule for silent installers (no GUI callback).
    ${If} $UpdateMode <> 1
      SetErrorLevel 1
      IfSilent +2 0
      MessageBox MB_ICONSTOP "Gunakan Full Installer atau jalankan paket update dengan /UPDATE /P."
      Abort
    ${EndIf}
  !endif
  !insertmacro OcsInstallerMutex
  ; Generate the manifest from the actual patched executable at NSIS compile time.
  !system 'powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "${TAURIDIR}\nsis\generate-payload-manifest.ps1" -TauriDir "${TAURIDIR}" -MainBinary "${MAINBINARYSRCPATH}" -OutputPath "${TAURIDIR}\target\ocs-payload.json"' = 0
  InitPluginsDir
  File /oname=$PLUGINSDIR\ocs-payload.json "${TAURIDIR}\target\ocs-payload.json"
  !insertmacro OcsGuard Preinstall
  ; No Ignore dialog on a locked payload; exact post-install hash verification is mandatory.
  SetOverwrite try
!macroend

!macro NSIS_HOOK_POSTINSTALL
  !insertmacro OcsGuard Postinstall
  CreateDirectory "$SMPROGRAMS\One Click School"
  CreateShortcut "$SMPROGRAMS\One Click School\One Click School.lnk" "$INSTDIR\OCS.exe"
  CreateShortcut "$DESKTOP\One Click School.lnk" "$INSTDIR\OCS.exe"
  ; Tauri's standard /UPDATE /R handling launches OCS only after successful completion.
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  !insertmacro OcsInstallerMutex
  !insertmacro OcsGuard Uninstall
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
  ; Never delete persistent data under %LOCALAPPDATA%\school.oneclick.ocs.
  Delete "$DESKTOP\One Click School.lnk"
  Delete "$SMPROGRAMS\One Click School\One Click School.lnk"
  RMDir "$SMPROGRAMS\One Click School"
!macroend

; Lightweight artifacts are intended for an existing OCS installation.
; Tauri's native NSIS updater passes /UPDATE. Reject a normal interactive
; reinstall before the stock reinstall page can run the old uninstaller.
!define OCS_LIGHTWEIGHT
!define MUI_CUSTOMFUNCTION_GUIINIT OcsLightGuiInit
Function OcsLightGuiInit
  Push $0
  ClearErrors
  ${GetOptions} $CMDLINE "/UPDATE" $0
  ${If} ${Errors}
    Pop $0
    SetErrorLevel 1
    MessageBox MB_ICONSTOP "Paket ini khusus pembaruan OCS. Gunakan Full Installer untuk instalasi pertama, atau jalankan setup.exe /UPDATE /P untuk upgrade manual."
    Quit
  ${EndIf}
  Pop $0
FunctionEnd

!include "${TAURIDIR}\nsis\hooks.nsh"

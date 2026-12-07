Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!include "LogicLib.nsh"

Name "OCS Demo"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\OCS-Demo"
RequestExecutionLevel user
SetCompressor /SOLID lzma
ShowInstDetails show
ShowUninstDetails show
Var NodeLock

!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\OCS-Launcher.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Launch OCS"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

!macro AcquireNodeLock
  CreateDirectory "$INSTDIR\node\system"
  System::Call 'kernel32::CreateFileW(w "$INSTDIR\node\system\launcher.lock", i 0xC0000000, i 0, p 0, i 4, i 128, p 0) p.r0'
  StrCpy $NodeLock $0
  ${If} $NodeLock == -1
    MessageBox MB_ICONSTOP "Close OCS using Exit OCS before continuing."
    Abort
  ${EndIf}
!macroend
!macro ReleaseNodeLock
  System::Call 'kernel32::CloseHandle(p $NodeLock)'
!macroend

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "This release requires Windows x64."
    Abort
  ${EndIf}
FunctionEnd

Section "OCS Demo"
  !insertmacro AcquireNodeLock
  IfFileExists "$INSTDIR\public.key" key_exists key_missing
  key_exists:
    FileOpen $1 "$INSTDIR\public.key" r
    FileRead $1 $2 64
    FileClose $1
    StrCmp $2 "${PUBLIC_KEY}" trusted mismatch
  key_missing:
    IfFileExists "$INSTDIR\node\data\ocs.sqlite" mismatch 0
    IfFileExists "$INSTDIR\node\system\installed.json" mismatch trusted
  mismatch:
    !insertmacro ReleaseNodeLock
    MessageBox MB_ICONSTOP "Existing OCS uses a different signing key. Uninstall OCS and move the old OCS-Demo folder to a backup location before installing this development build. Your data has not been removed."
    Abort
  trusted:
    SetOutPath "$INSTDIR"
    SetOverwrite on
    File "${BUNDLE}\OCS-Launcher.exe"
    File "${BUNDLE}\ocs-updater.exe"
    File "${BUNDLE}\START-HERE.txt"
    SetOverwrite off
    File "${BUNDLE}\public.key"
    File "${BUNDLE}\release-server.json"
    SetOverwrite on
    SetOutPath "$INSTDIR\packages"
    File "${BUNDLE}\packages\OCS-Initial-v1.0.0.ocs"
    SetOutPath "$INSTDIR"
    WriteUninstaller "$INSTDIR\Uninstall.exe"
    CreateDirectory "$SMPROGRAMS\OCS Demo"
    CreateShortcut "$SMPROGRAMS\OCS Demo\OCS Demo.lnk" "$INSTDIR\OCS-Launcher.exe"
    CreateShortcut "$SMPROGRAMS\OCS Demo\Uninstall OCS.lnk" "$INSTDIR\Uninstall.exe"
    CreateShortcut "$DESKTOP\OCS Demo.lnk" "$INSTDIR\OCS-Launcher.exe"
    WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OCSDemo" "DisplayName" "OCS Demo"
    WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OCSDemo" "DisplayVersion" "1.0.0"
    WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OCSDemo" "InstallLocation" "$INSTDIR"
    WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OCSDemo" "UninstallString" '$\"$INSTDIR\Uninstall.exe$\"'
    WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OCSDemo" "NoModify" 1
    WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OCSDemo" "NoRepair" 1
    !insertmacro ReleaseNodeLock
SectionEnd

Section "Uninstall"
  !insertmacro AcquireNodeLock
  Delete "$DESKTOP\OCS Demo.lnk"
  Delete "$SMPROGRAMS\OCS Demo\OCS Demo.lnk"
  Delete "$SMPROGRAMS\OCS Demo\Uninstall OCS.lnk"
  RMDir "$SMPROGRAMS\OCS Demo"
  Delete "$INSTDIR\OCS-Launcher.exe"
  Delete "$INSTDIR\ocs-updater.exe"
  Delete "$INSTDIR\START-HERE.txt"
  Delete "$INSTDIR\packages\OCS-Initial-v1.0.0.ocs"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR\packages"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OCSDemo"
  !insertmacro ReleaseNodeLock
  ; Preserve node data, public key and release-server.json.
SectionEnd

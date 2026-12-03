; Secure Network inbound HTTPS rule. Needs an elevated installer; otherwise netsh fails quietly
; and Settings offers a one-time fix. Rules are removed by name only.

; DEBUG BUILD ONLY: appends trace lines to %TEMP%\comida-install-debug.log, preserving the error flag.
!macro FLO_DBG LABEL
  Push $7
  Push $8
  Push $9
  StrCpy $8 0
  IfErrors 0 +2
    StrCpy $8 1
  ClearErrors
  System::Call 'kernel32::GetTickCount()i .r7'
  FileOpen $9 "$TEMP\comida-install-debug.log" a
  IfErrors +4
    FileSeek $9 0 END
    FileWrite $9 "$7 ${LABEL}$\r$\n"
    FileClose $9
  ClearErrors
  StrCmp $8 1 0 +2
    SetErrors
  Pop $9
  Pop $8
  Pop $7
!macroend

!macro preInit
  !insertmacro FLO_DBG "===== installer start: $EXEPATH ====="
!macroend

!macro customInit
  !insertmacro FLO_DBG "customInit: INSTDIR=$INSTDIR"
!macroend

!macro customInstall
  !insertmacro FLO_DBG "customInstall: netsh delete"
  nsExec::Exec 'netsh advfirewall firewall delete rule name="FloCafe Secure Network"'
  Pop $0
  !insertmacro FLO_DBG "customInstall: netsh delete exit=$0; netsh add"
  nsExec::Exec 'netsh advfirewall firewall add rule name="FloCafe Secure Network" dir=in action=allow program="$INSTDIR\${APP_EXECUTABLE_FILENAME}" protocol=TCP localport=443,3441-3470 profile=private remoteip=localsubnet enable=yes'
  Pop $0
  !insertmacro FLO_DBG "customInstall: netsh add exit=$0; done"
!macroend

!macro customUnInstall
  nsExec::Exec 'netsh advfirewall firewall delete rule name="FloCafe Secure Network"'
  Pop $0
!macroend

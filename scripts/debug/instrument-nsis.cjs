// Debug-only: injects FLO_DBG trace lines into electron-builder's NSIS templates
// so a stuck installer leaves %TEMP%\comida-install-debug.log behind.
const fs = require('fs');
const path = require('path');

const templatesDir = path.join(
  __dirname,
  '..',
  '..',
  'node_modules',
  'app-builder-lib',
  'templates',
  'nsis',
);

function sanitize(text) {
  return text.replace(/"/g, "'").replace(/`/g, "'").replace(/\$/g, '%').slice(0, 140);
}

function instrument(relativePath, shouldTrace) {
  if (process.env.FLO_DBG_ONLY && process.env.FLO_DBG_ONLY !== relativePath) return;
  const file = path.join(templatesDir, relativePath);
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const out = [];
  let count = 0;
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (shouldTrace(trimmed)) {
      const indent = line.match(/^\s*/)[0];
      out.push(`${indent}!insertmacro FLO_DBG "${relativePath}:${index + 1} ${sanitize(trimmed)}"`);
      count += 1;
    }
    out.push(line);
  });
  fs.writeFileSync(file, out.join('\n'));
  console.log(`instrumented ${relativePath}: ${count} trace points`);
  if (count === 0) throw new Error(`no trace points in ${relativePath}`);
}

const isInstruction = (t) =>
  t !== '' &&
  !t.startsWith('#') &&
  !t.startsWith(';') &&
  !t.startsWith('${') &&
  !t.endsWith(':') &&
  !t.startsWith('Var ') &&
  (!t.startsWith('!') || /^!insertmacro/i.test(t));

const startsWithAny = (prefixes) => (t) => prefixes.some((p) => t.startsWith(p));

instrument('installSection.nsh', isInstruction);
instrument(
  'include/installer.nsh',
  startsWithAny([
    'CreateShortCut',
    'WinShell::',
    'Rename ',
    'WriteRegStr',
    '!insertmacro cleanupOldMenuDirectory',
    '!insertmacro createMenuDirectory',
    'File /oname=${UNINSTALL_FILENAME}',
  ]),
);
instrument(
  'include/extractAppPackage.nsh',
  startsWithAny(['Nsis7z::', 'CopyFiles', 'MessageBox', 'Sleep', 'RMDir', 'CreateDirectory']),
);
instrument(
  'include/installUtil.nsh',
  startsWithAny(['ExecWait', '!insertmacro copyFile', 'MessageBox', 'Sleep']),
);
instrument(
  'include/allowOnlyOneInstallerInstance.nsh',
  startsWithAny([
    'nsExec::',
    'MessageBox',
    'Sleep',
    '!insertmacro FIND_PROCESS',
    '!insertmacro KILL_PROCESS',
    '${GetProcessInfo}',
  ]),
);

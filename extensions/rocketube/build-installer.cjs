const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const out = path.resolve(__dirname, '../../code/web/extension-build');
const installerDir = path.join(out, 'installer');
const extDir = path.join(installerDir, 'Extension');
const extZip = path.join(out, 'rocketube-extension-0.4.14-chrome.zip');
const installerZip = path.join(out, 'RocketTube-Installer-0.4.14.zip');

// Clean
if (fs.existsSync(installerDir)) fs.rmSync(installerDir, { recursive: true });
fs.mkdirSync(extDir, { recursive: true });

// 1. Copia scripts do instalador
fs.cpSync(path.join(__dirname, 'scripts', 'install-extension.ps1'), path.join(installerDir, 'install-extension.ps1'));
fs.cpSync(path.join(__dirname, 'scripts', 'InstallRocketTube.bat'), path.join(installerDir, 'InstallRocketTube.bat'));

// 2. Copia build da extensão (exceto ZIPs) para installer/Extension/
fs.readdirSync(out).forEach(e => {
  if (e === 'installer' || e.endsWith('.zip')) return;
  const src = path.join(out, e);
  const dst = path.join(extDir, e);
  fs.cpSync(src, dst, { recursive: true });
});

// 3. Zipa o installer/
try { fs.rmSync(installerZip, { force: true }); } catch {}
if (process.platform === 'win32') {
  execSync(
    `powershell -Command "Compress-Archive -Path '${installerDir.replace(/'/g, "''")}\\*' -DestinationPath '${installerZip.replace(/'/g, "''")}' -Force"`,
    { stdio: 'inherit' }
  );
} else {
  execSync(`cd "${installerDir}" && zip -r "${installerZip}" .`, { stdio: 'inherit' });
}

console.log(`\n\u2714 Instalador completo: ${installerZip}`);

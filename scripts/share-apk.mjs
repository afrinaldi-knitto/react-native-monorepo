#!/usr/bin/env node
/**
 * Scan semua APK di semua app monorepo & variant-nya, pilih secara interaktif
 * dengan tombol panah, lalu bagikan di LAN via HTTP server + QR code terminal.
 *
 * Usage:
 *   pnpm apk:share
 *   pnpm apk:share -- --app warehouse-scan --variant release
 *   pnpm apk:share -- --list
 *   pnpm apk:share -- --pick 1 --port 8787
 */
import net from 'node:net';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  formatBytes,
  formatRelativeTime,
  scanMonorepoApks,
} from './lib/apk-scanner.mjs';
import {
  detectLanInterfaces,
  isPrivateLanIpv4,
  isValidHostname,
  resolveQrHost,
  startApkServer,
} from './lib/apk-server.mjs';
import {renderQrToTerminal} from './lib/qrcode.mjs';
import {
  ANSI,
  promptSelect,
  restoreTerminal,
  waitForServerKey,
} from './lib/terminal-ui.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const printHelp = () => {
  console.log(`
${ANSI.bold}APK LAN QR Share (@knitto/rn-monorepo)${ANSI.reset}

Usage:
  pnpm apk:share [options]

Options:
  --app <name>        Filter berdasarkan nama/slug app (mis. quality-check)
  --variant <name>    Filter berdasarkan variant (mis. developmentDebug, release)
  --host <ip>         Override IP LAN bind (default: deteksi LAN privat otomatis)
  --qr-host <domain>  Override hostname lokal/intranet di URL QR (default: IP LAN langsung)
  --port <num>        Port HTTP server (default: 0 / otomatis dari OS)
  --timeout <min>     Auto-stop jika idle N menit (default: 30, 0..1440, 0 = tanpa timeout)
  --list              Tampilkan semua APK terdeteksi lalu keluar (non-interaktif)
  --pick <n>          Langsung pilih APK urutan ke-n (1-based) tanpa prompt
  --compact           Gunakan QR half-block lebih kecil (untuk terminal sangat sempit)
  --large             Tampilkan QR dengan quiet-zone ekstra lebar
  --invert            Tampilkan warna QR terbalik (untuk tema terminal khusus)
  --no-qr             Jangan cetak QR code (tampilkan URL saja)
  -h, --help          Tampilkan bantuan ini
`);
};

const requireValue = (argv, idx, flag) => {
  const val = argv[idx];
  if (val === undefined || val.trim() === '' || val.startsWith('-')) {
    throw new Error(`Flag ${flag} membutuhkan nilai yang valid.`);
  }
  return val.trim();
};

const parseArgs = argv => {
  const args = {
    app: null,
    variant: null,
    host: null,
    qrHost: null,
    rawIp: false,
    port: 0,
    timeoutMin: 30,
    list: false,
    pick: null,
    compact: false,
    large: false,
    invert: false,
    noQr: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--') continue;
    if (token === '-h' || token === '--help') {
      args.help = true;
    } else if (token === '--list') {
      args.list = true;
    } else if (token === '--compact') {
      args.compact = true;
    } else if (token === '--large') {
      args.large = true;
    } else if (token === '--invert') {
      args.invert = true;
    } else if (token === '--no-qr') {
      args.noQr = true;
    } else if (token === '--raw-ip') {
      args.rawIp = true;
    } else if (token === '--qr-host') {
      const val = requireValue(argv, ++i, '--qr-host');
      if (!isValidHostname(val)) {
        throw new Error(`Nilai --qr-host bukan hostname valid: ${val}`);
      }
      args.qrHost = val;
    } else if (token === '--app') {
      args.app = requireValue(argv, ++i, '--app');
    } else if (token === '--variant') {
      args.variant = requireValue(argv, ++i, '--variant');
    } else if (token === '--host') {
      const val = requireValue(argv, ++i, '--host');
      if (!net.isIPv4(val) || val === '0.0.0.0') {
        throw new Error(
          `Nilai --host harus alamat IPv4 spesifik (bukan 0.0.0.0): ${val}`,
        );
      }
      args.host = val;
    } else if (token === '--port') {
      const parsed = Number(requireValue(argv, ++i, '--port'));
      if (!Number.isInteger(parsed) || parsed < 0 || parsed > 65535) {
        throw new Error('Nilai --port harus angka bulat 0..65535.');
      }
      args.port = parsed;
    } else if (token === '--timeout') {
      const parsed = Number(requireValue(argv, ++i, '--timeout'));
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1440) {
        throw new Error('Nilai --timeout harus angka 0..1440 (menit).');
      }
      args.timeoutMin = parsed;
    } else if (token === '--pick') {
      const parsed = Number(requireValue(argv, ++i, '--pick'));
      if (!Number.isInteger(parsed) || parsed < 1) {
        throw new Error('Nilai --pick harus angka bulat >= 1.');
      }
      args.pick = parsed;
    } else {
      throw new Error(`Argumen tidak dikenal: ${token} (gunakan --help)`);
    }
  }

  return args;
};

const formatApkLine = (apk, index, isSelected = false) => {
  const ver = apk.versionName
    ? `v${apk.versionName}${apk.versionCode !== null ? ` (${apk.versionCode})` : ''}`
    : '-';
  const size = formatBytes(apk.sizeBytes);
  const age = formatRelativeTime(apk.mtimeMs);
  const variantTag = apk.variant.toLowerCase().includes('release')
    ? `${ANSI.green}${apk.variant}${ANSI.reset}`
    : `${ANSI.yellow}${apk.variant}${ANSI.reset}`;

  if (isSelected) {
    return `${apk.appSlug} · ${apk.variant} · ${ver} · ${size} · ${age}`;
  }
  return `${ANSI.dim}${String(index + 1).padStart(2, ' ')}.${ANSI.reset} ${ANSI.bold}${apk.appSlug}${ANSI.reset} · ${variantTag} · ${ver} · ${ANSI.dim}${size} · ${age}${ANSI.reset}`;
};

const printApkTable = apks => {
  if (apks.length === 0) {
    console.log(`${ANSI.yellow}Tidak ada artifact .apk yang ditemukan di apps/*${ANSI.reset}`);
    console.log('\nBuild APK terlebih dahulu, contoh:');
    console.log('  pnpm --filter @knitto/warehouse-scan buildApkDev');
    console.log('  pnpm --filter @knitto/warehouse-scan buildApkRelease');
    return;
  }

  console.log(`${ANSI.bold}Ditemukan ${apks.length} APK di monorepo:${ANSI.reset}\n`);
  apks.forEach((apk, idx) => {
    console.log(`  ${formatApkLine(apk, idx, false)}`);
    console.log(`      ${ANSI.dim}${apk.relativePath}${ANSI.reset}`);
  });
};

const resolveLanHost = async args => {
  if (args.host) {
    if (!isPrivateLanIpv4(args.host) && args.host !== '127.0.0.1') {
      console.warn(
        `${ANSI.yellow}Peringatan: --host ${args.host} bukan IP LAN privat RFC1918.${ANSI.reset}`,
      );
    }
    return args.host;
  }

  const interfaces = detectLanInterfaces();
  const privateLan = interfaces.filter(i => i.isPrivate && !i.isVirtual);

  if (privateLan.length === 0) {
    throw new Error(
      'Tidak ada interface LAN privat (Wi-Fi/Ethernet RFC1918) yang terdeteksi. ' +
        'Hubungkan ke Wi-Fi/LAN kantor atau tentukan IP secara eksplisit dengan --host <ip>.',
    );
  }

  if (privateLan.length === 1 || !process.stdin.isTTY || !process.stdout.isTTY || args.pick) {
    return privateLan[0].address;
  }

  const picked = await promptSelect({
    title: 'Pilih Interface Jaringan LAN',
    subtitle: 'Pilih IP yang satu jaringan Wi-Fi dengan HP Android:',
    items: privateLan,
    formatItem: iface => `${iface.address}  (${iface.name})`,
    hint: '↑/↓ navigasi · Enter pilih · q/Esc keluar',
  });

  if (picked.action !== 'select') {
    return null;
  }
  return picked.item.address;
};

const renderServingScreen = ({apk, serverInfo, args, timeoutMin, logs, useRawIpQr}) => {
  const ver = apk.versionName
    ? `v${apk.versionName}${apk.versionCode !== null ? ` (${apk.versionCode})` : ''}`
    : '-';
  const activeQrUrl = useRawIpQr ? serverInfo.url : serverInfo.qrUrl;
  const hasDomainQr = serverInfo.qrUrl !== serverInfo.url;
  const lines = [];

  lines.push(`${ANSI.bold}${ANSI.cyan}APK Siap Diunduh via QR Code (LAN)${ANSI.reset}`);
  lines.push('');
  lines.push(`  ${ANSI.bold}App     :${ANSI.reset} ${apk.displayName} (${apk.packageName})`);
  lines.push(`  ${ANSI.bold}Variant :${ANSI.reset} ${apk.variant} · ${ver}`);
  lines.push(`  ${ANSI.bold}File    :${ANSI.reset} ${serverInfo.downloadName} (${formatBytes(apk.sizeBytes)})`);
  lines.push(`  ${ANSI.bold}URL QR  :${ANSI.reset} ${ANSI.green}${activeQrUrl}${ANSI.reset}`);
  if (hasDomainQr) {
    lines.push(`  ${ANSI.bold}URL IP  :${ANSI.reset} ${ANSI.dim}${serverInfo.url}${ANSI.reset}`);
  }
  lines.push(
    `  ${ANSI.bold}Status  :${ANSI.reset} Menunggu scan · Unduhan selesai: ${ANSI.bold}${serverInfo.getDownloadsCompleted()}${ANSI.reset}${
      timeoutMin > 0 ? ` · Auto-stop idle ${timeoutMin}m` : ''
    }`,
  );
  lines.push('');

  if (!args.noQr) {
    lines.push(
      renderQrToTerminal(activeQrUrl, {
        ecLevel: 'L',
        quietZone: args.large ? 4 : 2,
        compact: args.compact,
        invert: args.invert,
      }),
    );
    lines.push('');
  }

  lines.push(
    `  ${ANSI.dim}Pastikan HP Android di jaringan Wi-Fi yang sama. Scan QR lewat kamera/scanner.${ANSI.reset}`,
  );
  if (process.stdin.isTTY && !args.pick) {
    const toggleHint = hasDomainQr ? ' · [u] ganti QR domain/IP' : '';
    lines.push(
      `  ${ANSI.dim}Tekan [b] pilih APK lain${toggleHint} · [q] atau [Ctrl+C] berhenti.${ANSI.reset}`,
    );
  } else {
    lines.push(`  ${ANSI.dim}Tekan [Ctrl+C] untuk berhenti.${ANSI.reset}`);
  }

  if (logs.length > 0) {
    lines.push('');
    lines.push(`  ${ANSI.bold}Aktivitas:${ANSI.reset}`);
    for (const entry of logs.slice(-5)) {
      lines.push(`  ${entry}`);
    }
  }

  if (process.stdout.isTTY) {
    process.stdout.write(ANSI.clearScreen + lines.join('\n') + '\n');
  } else {
    console.log(lines.join('\n'));
  }
};

const serveSelectedApk = async ({apk, host, args}) => {
  const timeoutMs = args.timeoutMin * 60 * 1000;
  const logs = [];
  const abortController = new AbortController();
  let timedOut = false;
  let useRawIpQr = false;

  const {qrHost} = await resolveQrHost(host, {
    qrHost: args.qrHost,
    rawIp: args.rawIp,
  });

  const timestamp = () =>
    new Date().toLocaleTimeString('id-ID', {hour12: false});

  let serverInfo;
  const redraw = () => {
    if (!serverInfo) return;
    renderServingScreen({
      apk,
      serverInfo,
      args,
      timeoutMin: args.timeoutMin,
      logs,
      useRawIpQr,
    });
  };

  serverInfo = await startApkServer({
    apkPath: apk.filePath,
    downloadName: apk.downloadName,
    host,
    publicHost: qrHost,
    port: args.port,
    timeoutMs,
    onDownloadStart: ({remoteAddress}) => {
      logs.push(`${ANSI.cyan}[${timestamp()}]${ANSI.reset} Mulai unduh dari ${remoteAddress}...`);
      redraw();
    },
    onDownloadComplete: ({remoteAddress, count}) => {
      logs.push(
        `${ANSI.green}[${timestamp()}]${ANSI.reset} Selesai diunduh oleh ${remoteAddress} (total #${count})`,
      );
      redraw();
    },
    onDownloadAbort: ({remoteAddress}) => {
      logs.push(`${ANSI.yellow}[${timestamp()}]${ANSI.reset} Unduhan dibatalkan oleh ${remoteAddress}`);
      redraw();
    },
    onTimeout: () => {
      timedOut = true;
      abortController.abort();
    },
  });

  const onSignal = () => {
    abortController.abort();
  };
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);
  process.once('SIGHUP', onSignal);

  try {
    redraw();
    const action = await waitForServerKey({
      allowBack: !args.pick,
      signal: abortController.signal,
      onKey: str => {
        if ((str === 'u' || str === 'U') && serverInfo.qrUrl !== serverInfo.url) {
          useRawIpQr = !useRawIpQr;
          redraw();
        }
      },
    });
    await serverInfo.stop();

    if (timedOut) {
      console.log(
        `\n${ANSI.yellow}Server berhenti otomatis karena idle selama ${args.timeoutMin} menit.${ANSI.reset}`,
      );
      if (serverInfo.getDownloadsCompleted() === 0) {
        console.log(
          `${ANSI.dim}Tips: Jika HP tidak bisa membuka link, cek firewall PC (port ${serverInfo.port}) atau AP isolation Wi-Fi.${ANSI.reset}`,
        );
      }
      return 'quit';
    }
    return action;
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    process.off('SIGHUP', onSignal);
    await serverInfo.stop();
  }
};

const main = async () => {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  let apks = scanMonorepoApks(rootDir, {
    app: args.app,
    variant: args.variant,
  });

  if (args.list) {
    printApkTable(apks);
    return;
  }

  if (apks.length === 0) {
    printApkTable(apks);
    process.exitCode = 1;
    return;
  }

  // Non-interactive selection via --pick or non-TTY fallback
  if (args.pick !== null) {
    const idx = args.pick - 1;
    if (idx < 0 || idx >= apks.length) {
      console.error(
        `${ANSI.red}Index --pick ${args.pick} di luar jangkauan (1..${apks.length}).${ANSI.reset}`,
      );
      process.exitCode = 1;
      return;
    }
    const host = await resolveLanHost(args);
    if (!host) return;
    await serveSelectedApk({apk: apks[idx], host, args});
    return;
  }

  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    if (apks.length === 1) {
      const host = await resolveLanHost(args);
      if (!host) return;
      await serveSelectedApk({apk: apks[0], host, args});
      return;
    }
    printApkTable(apks);
    console.log('\nTerminal non-interaktif terdeteksi. Gunakan --pick <nomor> untuk memilih APK.');
    return;
  }

  const host = await resolveLanHost(args);
  if (!host) return;

  let lastIndex = 0;
  while (true) {
    const choice = await promptSelect({
      title: `Pilih APK untuk Dibagikan (${apks.length} terdeteksi)`,
      subtitle: `LAN IP: ${host} · Diurutkan dari build terbaru`,
      items: apks,
      formatItem: formatApkLine,
      allowRescan: true,
      initialIndex: Math.min(lastIndex, apks.length - 1),
    });

    if (choice.action === 'cancel') {
      console.log(`${ANSI.dim}Dibatalkan.${ANSI.reset}`);
      return;
    }

    if (choice.action === 'rescan') {
      apks = scanMonorepoApks(rootDir, {
        app: args.app,
        variant: args.variant,
      });
      if (apks.length === 0) {
        printApkTable(apks);
        return;
      }
      lastIndex = 0;
      continue;
    }

    lastIndex = choice.index;
    const nextAction = await serveSelectedApk({
      apk: choice.item,
      host,
      args,
    });

    if (nextAction !== 'back') {
      console.log(`\n${ANSI.dim}Server dihentikan.${ANSI.reset}`);
      return;
    }
  }
};

process.on('exit', () => {
  restoreTerminal();
});

main().catch(err => {
  restoreTerminal();
  console.error(`${ANSI.red}Error:${ANSI.reset} ${err.message}`);
  process.exit(1);
});

#!/usr/bin/env node
/**
 * Ephemeral 2-Way LAN Drop (PC ↔ HP) via QR Code.
 *
 * Membuat sesi sementara di jaringan LAN lokal dengan token QR acak:
 * - HP scan QR → upload file / terima file / kirim teks cepat
 * - PC buka URL yang sama di browser (tekan [o] atau --open) untuk download/upload 2 arah
 * - Saat sesi berakhir (tombol Akhiri Sesi, Ctrl+C, atau idle timeout), seluruh file temp dihapus.
 *
 * Usage:
 *   pnpm lan:drop
 *   pnpm lan:drop -- --open
 *   pnpm lan:drop -- --port 8788 --timeout 15 --max-file-mb 200
 */
import {spawn} from 'node:child_process';
import net from 'node:net';
import {formatBytes} from './lib/apk-scanner.mjs';
import {
  detectLanInterfaces,
  isPrivateLanIpv4,
  isValidHostname,
  resolveQrHost,
} from './lib/apk-server.mjs';
import {
  startLanDropServer,
  sweepStaleSessionDirs,
} from './lib/lan-drop-server.mjs';
import {renderQrToTerminal} from './lib/qrcode.mjs';
import {
  ANSI,
  promptSelect,
  restoreTerminal,
  waitForServerKey,
} from './lib/terminal-ui.mjs';

const printHelp = () => {
  console.log(`
${ANSI.bold}LAN Drop — Transfer 2 Arah Sementara (PC ↔ HP)${ANSI.reset}

Usage:
  pnpm lan:drop [options]

Options:
  --host <ip>          Override IP LAN IPv4 (default: deteksi LAN privat otomatis)
  --qr-host <domain>   Override hostname lokal/intranet di URL QR (default: IP LAN langsung)
  --port <num>         Port HTTP server (default: 0 / otomatis dari OS)
  --timeout <min>      Auto-stop jika idle N menit (default: 30, 0..1440, 0 = nonaktif)
  --max-file-mb <mb>   Batas ukuran per file dalam MB (default: 500)
  --max-total-mb <mb>  Kuota total sesi dalam MB (default: 2048)
  --open               Otomatis buka halaman sesi di browser PC
  --compact            Gunakan QR half-block lebih kecil (untuk terminal sangat sempit)
  --large              Tampilkan QR dengan quiet-zone ekstra lebar
  --invert             Tampilkan warna QR terbalik (untuk tema terminal khusus)
  --no-qr              Jangan cetak QR code (tampilkan URL saja)
  -h, --help           Tampilkan bantuan ini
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
    host: null,
    qrHost: null,
    rawIp: false,
    port: 0,
    timeoutMin: 30,
    maxFileMb: 500,
    maxTotalMb: 2048,
    open: false,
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
    } else if (token === '--open') {
      args.open = true;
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
    } else if (token === '--host') {
      const val = requireValue(argv, ++i, '--host');
      if (!net.isIPv4(val) || val === '0.0.0.0') {
        throw new Error(
          `Nilai --host harus alamat IPv4 spesifik (bukan 0.0.0.0): ${val}`,
        );
      }
      args.host = val;
    } else if (token === '--port') {
      const raw = requireValue(argv, ++i, '--port');
      const parsed = Number(raw);
      if (!Number.isInteger(parsed) || parsed < 0 || parsed > 65535) {
        throw new Error('Nilai --port harus angka bulat 0..65535.');
      }
      args.port = parsed;
    } else if (token === '--timeout') {
      const raw = requireValue(argv, ++i, '--timeout');
      const parsed = Number(raw);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1440) {
        throw new Error('Nilai --timeout harus angka 0..1440 (menit).');
      }
      args.timeoutMin = parsed;
    } else if (token === '--max-file-mb') {
      const raw = requireValue(argv, ++i, '--max-file-mb');
      const parsed = Number(raw);
      if (!Number.isFinite(parsed) || parsed < 1 || parsed > 10240) {
        throw new Error('Nilai --max-file-mb harus angka 1..10240.');
      }
      args.maxFileMb = parsed;
    } else if (token === '--max-total-mb') {
      const raw = requireValue(argv, ++i, '--max-total-mb');
      const parsed = Number(raw);
      if (!Number.isFinite(parsed) || parsed < 1 || parsed > 20480) {
        throw new Error('Nilai --max-total-mb harus angka 1..20480.');
      }
      args.maxTotalMb = parsed;
    } else {
      throw new Error(`Argumen tidak dikenal: ${token} (gunakan --help)`);
    }
  }

  if (args.maxTotalMb < args.maxFileMb) {
    throw new Error('--max-total-mb tidak boleh lebih kecil dari --max-file-mb.');
  }

  return args;
};

const sanitizeForTerminal = value =>
  String(value ?? '')
    .replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const openInBrowser = url => {
  try {
    let cmd;
    let cmdArgs;
    if (process.platform === 'darwin') {
      cmd = 'open';
      cmdArgs = [url];
    } else if (process.platform === 'win32') {
      cmd = 'rundll32';
      cmdArgs = ['url.dll,FileProtocolHandler', url];
    } else {
      cmd = 'xdg-open';
      cmdArgs = [url];
    }
    const child = spawn(cmd, cmdArgs, {
      stdio: 'ignore',
      detached: true,
      shell: false,
    });
    child.on('error', () => {});
    child.unref();
    return true;
  } catch {
    return false;
  }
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

  if (privateLan.length === 1 || !process.stdin.isTTY || !process.stdout.isTTY) {
    return privateLan[0].address;
  }

  const picked = await promptSelect({
    title: 'Pilih Interface Jaringan LAN',
    subtitle: 'Pilih IP yang satu jaringan Wi-Fi dengan HP:',
    items: privateLan,
    formatItem: iface => `${iface.address}  (${iface.name})`,
    hint: '↑/↓ navigasi · Enter pilih · q/Esc keluar',
  });

  if (picked.action !== 'select') {
    return null;
  }
  return picked.item.address;
};

const renderScreen = ({serverInfo, args, logs, useRawIpQr}) => {
  const stats = serverInfo.getStats();
  const activeQrUrl = useRawIpQr ? serverInfo.url : serverInfo.qrUrl;
  const hasDomainQr = serverInfo.qrUrl !== serverInfo.url;
  const lines = [];

  lines.push(`${ANSI.bold}${ANSI.cyan}LAN Drop — Sesi 2 Arah Aktif (PC ↔ HP)${ANSI.reset}`);
  lines.push('');
  lines.push(`  ${ANSI.bold}URL QR   :${ANSI.reset} ${ANSI.green}${activeQrUrl}${ANSI.reset}`);
  if (hasDomainQr) {
    lines.push(
      `  ${ANSI.bold}URL IP   :${ANSI.reset} ${ANSI.dim}${serverInfo.url}${ANSI.reset}`,
    );
  }
  lines.push(
    `  ${ANSI.bold}Storage  :${ANSI.reset} ${stats.fileCount} file (${formatBytes(stats.usedBytes)} / ${formatBytes(serverInfo.limits.maxTotalBytes)}) · ${stats.noteCount} teks · ${stats.sseClients} browser aktif`,
  );
  lines.push(
    `  ${ANSI.bold}Masa     :${ANSI.reset} Temporary (hapus otomatis saat sesi ditutup${
      args.timeoutMin > 0 ? ` / idle ${args.timeoutMin}m` : ''
    })`,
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
    `  ${ANSI.dim}Scan QR dari HP dan buka URL yang sama di browser PC (gunakan hanya di Wi-Fi kantor terpercaya).${ANSI.reset}`,
  );
  if (process.stdin.isTTY) {
    const toggleHint = hasDomainQr ? ' · [u] ganti QR domain/IP' : '';
    lines.push(
      `  ${ANSI.dim}Tekan [o] buka browser PC${toggleHint} · [q] atau [Ctrl+C] akhiri sesi & hapus semua file.${ANSI.reset}`,
    );
  } else {
    lines.push(
      `  ${ANSI.dim}Tekan [Ctrl+C] akhiri sesi & hapus semua file.${ANSI.reset}`,
    );
  }

  if (logs.length > 0) {
    lines.push('');
    lines.push(`  ${ANSI.bold}Aktivitas:${ANSI.reset}`);
    for (const entry of logs.slice(-6)) {
      lines.push(`  ${entry}`);
    }
  }

  if (process.stdout.isTTY) {
    process.stdout.write(ANSI.clearScreen + lines.join('\n') + '\n');
  } else {
    console.log(lines.join('\n'));
  }
};

const main = async () => {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  sweepStaleSessionDirs();

  const host = await resolveLanHost(args);
  if (!host) {
    console.log(`${ANSI.dim}Dibatalkan.${ANSI.reset}`);
    return;
  }

  const {qrHost} = await resolveQrHost(host, {
    qrHost: args.qrHost,
    rawIp: args.rawIp,
  });

  const logs = [];
  const abortController = new AbortController();
  let endReason = 'manual';
  let useRawIpQr = false;
  let serverInfo;

  const ts = () => new Date().toLocaleTimeString('id-ID', {hour12: false});
  const redraw = () => {
    if (!serverInfo) return;
    renderScreen({serverInfo, args, logs, useRawIpQr});
  };

  serverInfo = await startLanDropServer({
    host,
    publicHost: qrHost,
    port: args.port,
    timeoutMs: args.timeoutMin * 60 * 1000,
    maxFileBytes: Math.floor(args.maxFileMb * 1024 * 1024),
    maxTotalBytes: Math.floor(args.maxTotalMb * 1024 * 1024),
    onEvent: evt => {
      if (evt.type === 'file-added') {
        const safeName = sanitizeForTerminal(evt.file.name);
        logs.push(
          `${ANSI.green}[${ts()}]${ANSI.reset} Upload: ${safeName} (${formatBytes(evt.file.sizeBytes)}) dari ${evt.remoteAddress}`,
        );
      } else if (evt.type === 'file-downloaded') {
        const safeName = sanitizeForTerminal(evt.file.name);
        logs.push(
          `${ANSI.cyan}[${ts()}]${ANSI.reset} Download: ${safeName} oleh ${evt.remoteAddress}`,
        );
      } else if (evt.type === 'file-deleted') {
        const safeName = sanitizeForTerminal(evt.file.name);
        logs.push(`${ANSI.yellow}[${ts()}]${ANSI.reset} Dihapus: ${safeName}`);
      } else if (evt.type === 'note-added') {
        const preview = sanitizeForTerminal(evt.note.text).slice(0, 48);
        logs.push(
          `${ANSI.green}[${ts()}]${ANSI.reset} Teks baru dari ${evt.remoteAddress}: "${preview}"`,
        );
      } else if (evt.type === 'note-deleted') {
        logs.push(`${ANSI.yellow}[${ts()}]${ANSI.reset} Catatan dihapus`);
      }
      redraw();
    },
    onTimeout: () => {
      endReason = 'timeout';
      abortController.abort();
    },
    onSessionEnd: reason => {
      endReason = reason || 'web';
      abortController.abort();
    },
  });

  const onExitCleanup = () => {
    serverInfo.cleanupSync();
    restoreTerminal();
  };
  const onSignal = () => {
    endReason = 'signal';
    abortController.abort();
  };

  process.once('exit', onExitCleanup);
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);
  process.once('SIGHUP', onSignal);

  try {
    redraw();
    if (args.open) {
      openInBrowser(serverInfo.url);
    }

    await waitForServerKey({
      allowBack: false,
      signal: abortController.signal,
      onKey: str => {
        if (str === 'o' || str === 'O') {
          const ok = openInBrowser(serverInfo.url);
          logs.push(
            ok
              ? `${ANSI.cyan}[${ts()}]${ANSI.reset} Membuka sesi di browser PC...`
              : `${ANSI.yellow}[${ts()}]${ANSI.reset} Gagal membuka browser otomatis, salin URL di atas.`,
          );
          redraw();
        } else if (
          (str === 'u' || str === 'U') &&
          serverInfo.qrUrl !== serverInfo.url
        ) {
          useRawIpQr = !useRawIpQr;
          logs.push(
            `${ANSI.cyan}[${ts()}]${ANSI.reset} QR diganti ke mode ${useRawIpQr ? 'IP langsung' : 'domain LAN'}`,
          );
          redraw();
        }
      },
    });
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    process.off('SIGHUP', onSignal);
    await serverInfo.stop(endReason);
    restoreTerminal();
  }

  if (endReason === 'timeout') {
    console.log(
      `\n${ANSI.yellow}Sesi berakhir otomatis karena idle selama ${args.timeoutMin} menit.${ANSI.reset}`,
    );
  } else if (endReason === 'web') {
    console.log(`\n${ANSI.green}Sesi diakhiri melalui browser.${ANSI.reset}`);
  } else {
    console.log(`\n${ANSI.dim}Sesi dihentikan.${ANSI.reset}`);
  }
  console.log(`${ANSI.dim}Seluruh file temporary di sesi telah dihapus permanen.${ANSI.reset}`);
};

main().catch(err => {
  restoreTerminal();
  console.error(`${ANSI.red}Error:${ANSI.reset} ${err.message}`);
  process.exit(1);
});

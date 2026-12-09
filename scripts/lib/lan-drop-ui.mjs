/**
 * Responsive offline single-page HTML UI for 2-way ephemeral LAN Drop sessions.
 * Uses strict CSP nonces and safe DOM APIs (createElement + textContent, zero innerHTML).
 */

const serializeForScript = value =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

export const renderLanDropHtml = ({nonce, basePath, limits, qrSvg = '', qrUrl = ''}) => {
  const configJson = serializeForScript({basePath, limits, qrUrl});

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="referrer" content="no-referrer" />
  <title>LAN Drop — Sesi Sementara</title>
  <style nonce="${nonce}">
    :root {
      --bg: #0f172a;
      --card: #1e293b;
      --card-2: #0b1220;
      --border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-dark: #0284c7;
      --ok: #22c55e;
      --warn: #f59e0b;
      --danger: #ef4444;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.45;
      min-height: 100vh;
    }
    .wrap {
      max-width: 820px;
      margin: 0 auto;
      padding: 16px 16px 48px;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 16px;
    }
    .title-group h1 {
      margin: 0;
      font-size: 1.25rem;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .sub {
      color: var(--muted);
      font-size: 0.85rem;
      margin-top: 2px;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.78rem;
      padding: 3px 10px;
      border-radius: 999px;
      background: #0f293a;
      color: var(--accent);
      border: 1px solid #1e4b66;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--ok);
    }
    .dot.offline { background: var(--warn); }
    .dot.ended { background: var(--danger); }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 16px;
    }
    .card h2 {
      margin: 0 0 12px;
      font-size: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .quota {
      font-size: 0.8rem;
      color: var(--muted);
      font-weight: 400;
    }
    .dropzone {
      border: 2px dashed var(--border);
      border-radius: 10px;
      padding: 24px 16px;
      text-align: center;
      cursor: pointer;
      background: var(--card-2);
      transition: border-color 0.15s, background 0.15s;
    }
    .dropzone.active {
      border-color: var(--accent);
      background: #0d2236;
    }
    .dropzone p {
      margin: 0 0 10px;
      color: var(--muted);
      font-size: 0.92rem;
    }
    .file-input { display: none; }
    button, .btn {
      font: inherit;
      border: 1px solid transparent;
      border-radius: 8px;
      padding: 8px 14px;
      cursor: pointer;
      font-size: 0.88rem;
      font-weight: 600;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      color: var(--text);
      background: #334155;
    }
    button:hover, .btn:hover { filter: brightness(1.08); }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-primary { background: var(--accent-dark); color: #fff; }
    .btn-danger { background: #7f1d1d; border-color: #991b1b; color: #fecaca; }
    .btn-danger.confirm { background: var(--danger); color: #fff; }
    .btn-sm { padding: 5px 10px; font-size: 0.8rem; }
    .progress-list {
      margin-top: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .progress-item {
      background: var(--card-2);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px;
    }
    .progress-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 0.84rem;
      margin-bottom: 6px;
    }
    .progress-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bar-track {
      height: 6px;
      border-radius: 999px;
      background: #1e293b;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      background: var(--accent);
      width: 0%;
      transition: width 0.1s linear;
    }
    .list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .item {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: var(--card-2);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px;
    }
    .item-meta {
      min-width: 0;
      flex: 1 1 220px;
    }
    .item-title {
      font-weight: 600;
      font-size: 0.92rem;
      word-break: break-word;
    }
    .item-sub {
      color: var(--muted);
      font-size: 0.78rem;
      margin-top: 2px;
    }
    .item-actions {
      display: flex;
      gap: 8px;
      flex-shrink: 0;
    }
    .note-form {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 12px;
    }
    textarea {
      width: 100%;
      min-height: 76px;
      resize: vertical;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--card-2);
      color: var(--text);
      padding: 10px;
      font: inherit;
      font-size: 0.9rem;
    }
    .note-text {
      white-space: pre-wrap;
      word-break: break-word;
      font-size: 0.9rem;
      margin: 0;
    }
    .empty {
      color: var(--muted);
      font-size: 0.88rem;
      text-align: center;
      padding: 14px 8px;
    }
    .toast {
      position: fixed;
      bottom: 18px;
      left: 50%;
      transform: translateX(-50%);
      background: #0f172a;
      color: #f8fafc;
      border: 1px solid var(--accent);
      padding: 10px 16px;
      border-radius: 999px;
      font-size: 0.85rem;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      z-index: 50;
      display: none;
    }
    .toast.show { display: block; }
    .ended-banner {
      display: none;
      background: #450a0a;
      border: 1px solid #991b1b;
      color: #fecaca;
      border-radius: 10px;
      padding: 14px;
      margin-bottom: 16px;
      font-size: 0.9rem;
    }
    .ended-banner.show { display: block; }
    .qr-panel {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
    }
    .qr-panel.hidden { display: none; }
    .qr-box {
      width: 210px;
      height: 210px;
      background: #ffffff;
      border-radius: 10px;
      padding: 6px;
      flex-shrink: 0;
    }
    .qr-box svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .qr-info {
      flex: 1 1 220px;
      min-width: 0;
    }
    .qr-url {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.82rem;
      color: var(--accent);
      word-break: break-all;
      margin: 6px 0 0;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div class="title-group">
        <h1>LAN Drop <span class="badge"><span id="statusDot" class="dot"></span><span id="statusText">Terhubung</span></span></h1>
        <div class="sub">Transfer 2 arah PC ↔ HP · Sesi sementara, semua file terhapus saat sesi berakhir</div>
      </div>
      <button id="endSessionBtn" type="button" class="btn-danger">Akhiri Sesi</button>
    </header>

    <div id="endedBanner" class="ended-banner">
      Sesi telah berakhir dan seluruh file sementara di server sudah dihapus. Anda dapat menutup halaman ini.
    </div>

    ${
      qrSvg
        ? `<section class="card">
      <h2>
        <span>QR Code untuk HP</span>
        <button id="toggleQrBtn" type="button" class="btn-sm">Sembunyikan</button>
      </h2>
      <div id="qrPanel" class="qr-panel">
        <div class="qr-box">${qrSvg}</div>
        <div class="qr-info">
          <div class="sub">Scan QR vektor ini dari HP Anda (lebih tajam & cepat terdeteksi dibanding QR terminal).</div>
          <div id="qrUrlText" class="qr-url"></div>
        </div>
      </div>
    </section>`
        : ''
    }

    <section class="card">
      <h2>
        <span>Upload File</span>
        <span id="quotaText" class="quota"></span>
      </h2>
      <div id="dropzone" class="dropzone" tabindex="0" role="button" aria-label="Pilih atau tarik file untuk diupload">
        <p>Tarik file ke sini atau ketuk untuk memilih file dari perangkat</p>
        <button id="pickBtn" type="button" class="btn-primary">Pilih File</button>
        <input id="fileInput" class="file-input" type="file" multiple />
      </div>
      <div id="progressList" class="progress-list"></div>
    </section>

    <section class="card">
      <h2>
        <span>File di Sesi (<span id="fileCount">0</span>)</span>
      </h2>
      <div id="fileList" class="list"></div>
    </section>

    <section class="card">
      <h2>
        <span>Catatan / Teks Cepat (<span id="noteCount">0</span>)</span>
      </h2>
      <form id="noteForm" class="note-form">
        <textarea id="noteInput" placeholder="Ketik teks, link, atau potongan log untuk dikirim antar perangkat..."></textarea>
        <div>
          <button id="noteSubmitBtn" type="submit" class="btn-primary">Kirim Teks</button>
        </div>
      </form>
      <div id="noteList" class="list"></div>
    </section>
  </div>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>

  <script nonce="${nonce}">
    (() => {
      const CONFIG = ${configJson};
      const BASE = CONFIG.basePath;
      const REQ_HEADER = {'X-Requested-With': 'lan-drop'};

      let state = {files: [], notes: [], limits: CONFIG.limits, usedBytes: 0};
      let sessionEnded = false;
      let confirmEndArmed = false;
      let confirmEndTimer = null;
      let eventSource = null;
      let toastTimer = null;

      const el = {
        statusDot: document.getElementById('statusDot'),
        statusText: document.getElementById('statusText'),
        endedBanner: document.getElementById('endedBanner'),
        endSessionBtn: document.getElementById('endSessionBtn'),
        quotaText: document.getElementById('quotaText'),
        dropzone: document.getElementById('dropzone'),
        pickBtn: document.getElementById('pickBtn'),
        fileInput: document.getElementById('fileInput'),
        progressList: document.getElementById('progressList'),
        fileCount: document.getElementById('fileCount'),
        fileList: document.getElementById('fileList'),
        noteCount: document.getElementById('noteCount'),
        noteForm: document.getElementById('noteForm'),
        noteInput: document.getElementById('noteInput'),
        noteSubmitBtn: document.getElementById('noteSubmitBtn'),
        noteList: document.getElementById('noteList'),
        toggleQrBtn: document.getElementById('toggleQrBtn'),
        qrPanel: document.getElementById('qrPanel'),
        qrUrlText: document.getElementById('qrUrlText'),
        toast: document.getElementById('toast'),
      };

      if (el.qrUrlText && CONFIG.qrUrl) {
        el.qrUrlText.textContent = CONFIG.qrUrl;
      }
      if (el.toggleQrBtn && el.qrPanel) {
        el.toggleQrBtn.addEventListener('click', () => {
          const hidden = el.qrPanel.classList.toggle('hidden');
          el.toggleQrBtn.textContent = hidden ? 'Tampilkan QR' : 'Sembunyikan';
        });
      }

      const showToast = msg => {
        el.toast.textContent = msg;
        el.toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2600);
      };

      const formatBytes = bytes => {
        if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
        const units = ['B', 'KB', 'MB', 'GB'];
        let val = bytes;
        let idx = 0;
        while (val >= 1024 && idx < units.length - 1) {
          val /= 1024;
          idx += 1;
        }
        return idx === 0 ? Math.round(val) + ' ' + units[idx] : val.toFixed(1) + ' ' + units[idx];
      };

      const formatTime = ts => {
        try {
          return new Date(ts).toLocaleTimeString('id-ID', {hour12: false});
        } catch {
          return '';
        }
      };

      const setConnectionStatus = (mode, label) => {
        el.statusDot.className = 'dot' + (mode === 'ok' ? '' : ' ' + mode);
        el.statusText.textContent = label;
      };

      const markEnded = () => {
        sessionEnded = true;
        if (eventSource) {
          eventSource.close();
          eventSource = null;
        }
        setConnectionStatus('ended', 'Sesi Berakhir');
        el.endedBanner.classList.add('show');
        el.endSessionBtn.disabled = true;
        el.pickBtn.disabled = true;
        el.fileInput.disabled = true;
        el.noteInput.disabled = true;
        el.noteSubmitBtn.disabled = true;
        state.files = [];
        state.notes = [];
        state.usedBytes = 0;
        renderState();
      };

      const copyText = async (text, targetNode) => {
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            showToast('Teks disalin');
            return;
          }
        } catch {
          // Fallback below for HTTP LAN non-secure context
        }
        if (targetNode && window.getSelection) {
          const selection = window.getSelection();
          if (selection) {
            const range = document.createRange();
            range.selectNodeContents(targetNode);
            selection.removeAllRanges();
            selection.addRange(range);
            showToast('Teks dipilih — tekan Copy / Ctrl+C');
            return;
          }
        }
        showToast('Pilih teks lalu salin secara manual');
      };

      const renderState = () => {
        el.quotaText.textContent =
          'Terpakai ' + formatBytes(state.usedBytes) + ' / ' + formatBytes(state.limits.maxTotalBytes) +
          ' (maks ' + formatBytes(state.limits.maxFileBytes) + '/file)';

        el.fileCount.textContent = String(state.files.length);
        el.fileList.replaceChildren();

        if (state.files.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'empty';
          empty.textContent = 'Belum ada file di sesi ini.';
          el.fileList.appendChild(empty);
        } else {
          for (const file of state.files) {
            const row = document.createElement('div');
            row.className = 'item';

            const meta = document.createElement('div');
            meta.className = 'item-meta';

            const title = document.createElement('div');
            title.className = 'item-title';
            title.textContent = file.name;

            const sub = document.createElement('div');
            sub.className = 'item-sub';
            sub.textContent = formatBytes(file.sizeBytes) + ' · ' + formatTime(file.uploadedAt);

            meta.append(title, sub);

            const actions = document.createElement('div');
            actions.className = 'item-actions';

            const dl = document.createElement('a');
            dl.className = 'btn btn-primary btn-sm';
            dl.href = BASE + '/api/files/' + encodeURIComponent(file.id);
            dl.setAttribute('download', file.name);
            dl.textContent = 'Download';

            const del = document.createElement('button');
            del.type = 'button';
            del.className = 'btn-danger btn-sm';
            del.textContent = 'Hapus';
            del.disabled = sessionEnded;
            del.addEventListener('click', () => deleteFile(file.id));

            actions.append(dl, del);
            row.append(meta, actions);
            el.fileList.appendChild(row);
          }
        }

        el.noteCount.textContent = String(state.notes.length);
        el.noteList.replaceChildren();

        if (state.notes.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'empty';
          empty.textContent = 'Belum ada catatan di sesi ini.';
          el.noteList.appendChild(empty);
        } else {
          for (const note of state.notes) {
            const row = document.createElement('div');
            row.className = 'item';

            const meta = document.createElement('div');
            meta.className = 'item-meta';

            const p = document.createElement('p');
            p.className = 'note-text';
            p.textContent = note.text;

            const sub = document.createElement('div');
            sub.className = 'item-sub';
            sub.textContent = formatTime(note.createdAt);

            meta.append(p, sub);

            const actions = document.createElement('div');
            actions.className = 'item-actions';

            const copyBtn = document.createElement('button');
            copyBtn.type = 'button';
            copyBtn.className = 'btn-primary btn-sm';
            copyBtn.textContent = 'Salin';
            copyBtn.addEventListener('click', () => copyText(note.text, p));

            const del = document.createElement('button');
            del.type = 'button';
            del.className = 'btn-danger btn-sm';
            del.textContent = 'Hapus';
            del.disabled = sessionEnded;
            del.addEventListener('click', () => deleteNote(note.id));

            actions.append(copyBtn, del);
            row.append(meta, actions);
            el.noteList.appendChild(row);
          }
        }
      };

      const fetchState = async () => {
        if (sessionEnded) return;
        try {
          const res = await fetch(BASE + '/api/state', {cache: 'no-store'});
          if (!res.ok) {
            if (res.status === 404 || res.status === 410) markEnded();
            return;
          }
          const data = await res.json();
          state = data;
          renderState();
        } catch {
          setConnectionStatus('offline', 'Menghubungkan ulang...');
        }
      };

      const uploadSingleFile = file => {
        if (sessionEnded) return;
        if (file.size > state.limits.maxFileBytes) {
          showToast('File terlalu besar (maks ' + formatBytes(state.limits.maxFileBytes) + ')');
          return;
        }

        const itemEl = document.createElement('div');
        itemEl.className = 'progress-item';

        const head = document.createElement('div');
        head.className = 'progress-head';

        const nameEl = document.createElement('span');
        nameEl.className = 'progress-name';
        nameEl.textContent = file.name + ' (' + formatBytes(file.size) + ')';

        const right = document.createElement('div');
        right.style.display = 'flex';
        right.style.alignItems = 'center';
        right.style.gap = '8px';

        const pctEl = document.createElement('span');
        pctEl.textContent = '0%';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'btn-sm';
        cancelBtn.textContent = 'Batal';

        right.append(pctEl, cancelBtn);
        head.append(nameEl, right);

        const track = document.createElement('div');
        track.className = 'bar-track';
        const fill = document.createElement('div');
        fill.className = 'bar-fill';
        track.appendChild(fill);

        itemEl.append(head, track);
        el.progressList.appendChild(itemEl);

        const xhr = new XMLHttpRequest();
        xhr.open('POST', BASE + '/api/upload');
        xhr.setRequestHeader('X-Requested-With', 'lan-drop');
        xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name));
        xhr.setRequestHeader('Content-Type', 'application/octet-stream');

        cancelBtn.addEventListener('click', () => {
          xhr.abort();
        });

        xhr.upload.addEventListener('progress', evt => {
          if (evt.lengthComputable && evt.total > 0) {
            const pct = Math.min(100, Math.round((evt.loaded / evt.total) * 100));
            pctEl.textContent = pct + '%';
            fill.style.width = pct + '%';
          }
        });

        xhr.addEventListener('load', () => {
          itemEl.remove();
          if (xhr.status >= 200 && xhr.status < 300) {
            showToast('Upload selesai: ' + file.name);
            fetchState();
          } else {
            let errMsg = 'Upload gagal (' + xhr.status + ')';
            try {
              const parsed = JSON.parse(xhr.responseText);
              if (parsed.error) errMsg = parsed.error;
            } catch {
              // ignore non-json
            }
            showToast(errMsg);
          }
        });

        xhr.addEventListener('error', () => {
          itemEl.remove();
          showToast('Koneksi terputus saat upload: ' + file.name);
        });

        xhr.addEventListener('abort', () => {
          itemEl.remove();
          showToast('Upload dibatalkan: ' + file.name);
        });

        xhr.send(file);
      };

      const handleFiles = fileList => {
        for (const file of Array.from(fileList || [])) {
          uploadSingleFile(file);
        }
      };

      const deleteFile = async id => {
        if (sessionEnded) return;
        const res = await fetch(BASE + '/api/files/' + encodeURIComponent(id), {
          method: 'DELETE',
          headers: REQ_HEADER,
        });
        if (!res.ok) {
          showToast('Gagal menghapus file');
        }
      };

      const deleteNote = async id => {
        if (sessionEnded) return;
        const res = await fetch(BASE + '/api/notes/' + encodeURIComponent(id), {
          method: 'DELETE',
          headers: REQ_HEADER,
        });
        if (!res.ok) {
          showToast('Gagal menghapus catatan');
        }
      };

      el.pickBtn.addEventListener('click', evt => {
        evt.stopPropagation();
        el.fileInput.click();
      });

      el.dropzone.addEventListener('click', () => {
        if (!sessionEnded) el.fileInput.click();
      });

      el.dropzone.addEventListener('keydown', evt => {
        if ((evt.key === 'Enter' || evt.key === ' ') && !sessionEnded) {
          evt.preventDefault();
          el.fileInput.click();
        }
      });

      el.fileInput.addEventListener('change', () => {
        handleFiles(el.fileInput.files);
        el.fileInput.value = '';
      });

      ['dragenter', 'dragover'].forEach(evName => {
        el.dropzone.addEventListener(evName, evt => {
          evt.preventDefault();
          if (!sessionEnded) el.dropzone.classList.add('active');
        });
      });

      ['dragleave', 'drop'].forEach(evName => {
        el.dropzone.addEventListener(evName, evt => {
          evt.preventDefault();
          el.dropzone.classList.remove('active');
        });
      });

      el.dropzone.addEventListener('drop', evt => {
        if (!sessionEnded && evt.dataTransfer?.files) {
          handleFiles(evt.dataTransfer.files);
        }
      });

      el.noteForm.addEventListener('submit', async evt => {
        evt.preventDefault();
        if (sessionEnded) return;
        const text = el.noteInput.value.trim();
        if (!text) return;
        el.noteSubmitBtn.disabled = true;
        try {
          const res = await fetch(BASE + '/api/notes', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', ...REQ_HEADER},
            body: JSON.stringify({text}),
          });
          if (res.ok) {
            el.noteInput.value = '';
            showToast('Teks terkirim');
          } else {
            let errMsg = 'Gagal mengirim teks';
            try {
              const data = await res.json();
              if (data.error) errMsg = data.error;
            } catch {
              // ignore
            }
            showToast(errMsg);
          }
        } catch {
          showToast('Koneksi gagal saat mengirim teks');
        } finally {
          if (!sessionEnded) el.noteSubmitBtn.disabled = false;
        }
      });

      el.endSessionBtn.addEventListener('click', async () => {
        if (sessionEnded) return;
        if (!confirmEndArmed) {
          confirmEndArmed = true;
          el.endSessionBtn.classList.add('confirm');
          el.endSessionBtn.textContent = 'Klik lagi untuk Hapus & Akhiri';
          clearTimeout(confirmEndTimer);
          confirmEndTimer = setTimeout(() => {
            confirmEndArmed = false;
            el.endSessionBtn.classList.remove('confirm');
            el.endSessionBtn.textContent = 'Akhiri Sesi';
          }, 4000);
          return;
        }
        clearTimeout(confirmEndTimer);
        el.endSessionBtn.disabled = true;
        try {
          await fetch(BASE + '/api/session/end', {
            method: 'POST',
            headers: REQ_HEADER,
          });
        } catch {
          // Server may close socket right after response
        }
        markEnded();
      });

      const connectEvents = () => {
        if (sessionEnded) return;
        eventSource = new EventSource(BASE + '/api/events');
        eventSource.addEventListener('open', () => {
          setConnectionStatus('ok', 'Terhubung');
          fetchState();
        });
        eventSource.addEventListener('error', () => {
          if (!sessionEnded) {
            setConnectionStatus('offline', 'Menghubungkan ulang...');
          }
        });
        ['file-added', 'file-deleted', 'note-added', 'note-deleted'].forEach(ev => {
          eventSource.addEventListener(ev, () => fetchState());
        });
        eventSource.addEventListener('session-ended', () => {
          markEnded();
        });
      };

      fetchState();
      connectEvents();
    })();
  </script>
</body>
</html>`;
};

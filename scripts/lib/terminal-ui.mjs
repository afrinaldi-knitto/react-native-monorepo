import readline from 'node:readline';

export const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  hideCursor: '\x1b[?25l',
  showCursor: '\x1b[?25h',
  clearScreen: '\x1b[2J\x1b[H',
};

const ensureKeypress = input => {
  if (!input.__apkShareKeypressBound) {
    readline.emitKeypressEvents(input);
    input.__apkShareKeypressBound = true;
  }
};

export const restoreTerminal = (input = process.stdin, output = process.stdout) => {
  if (input.isTTY && typeof input.setRawMode === 'function') {
    try {
      input.setRawMode(false);
    } catch {
      // Ignore if stdin already closed
    }
  }
  if (output.isTTY) {
    output.write(ANSI.showCursor);
  }
};

/**
 * Interactive arrow-key selector using Node built-in readline keypress events.
 * Returns:
 * - { action: 'select', index, item }
 * - { action: 'rescan' }
 * - { action: 'cancel' }
 */
export const promptSelect = ({
  title,
  subtitle = '',
  items,
  formatItem,
  hint = '↑/↓ navigasi · Enter pilih · r scan ulang · q/Esc keluar',
  allowRescan = false,
  initialIndex = 0,
  input = process.stdin,
  output = process.stdout,
}) =>
  new Promise(resolve => {
    if (!input.isTTY || !output.isTTY) {
      resolve({action: 'cancel'});
      return;
    }

    ensureKeypress(input);
    let selected = Math.max(0, Math.min(initialIndex, items.length - 1));
    let scrollOffset = 0;

    const render = () => {
      const termRows = output.rows || 24;
      const reservedLines = 6 + (subtitle ? 1 : 0);
      const maxVisible = Math.max(4, Math.min(items.length, termRows - reservedLines));

      if (selected < scrollOffset) {
        scrollOffset = selected;
      } else if (selected >= scrollOffset + maxVisible) {
        scrollOffset = selected - maxVisible + 1;
      }

      const lines = [];
      lines.push(`${ANSI.bold}${ANSI.cyan}${title}${ANSI.reset}`);
      if (subtitle) {
        lines.push(`${ANSI.dim}${subtitle}${ANSI.reset}`);
      }
      lines.push('');

      if (scrollOffset > 0) {
        lines.push(`  ${ANSI.dim}↑ (${scrollOffset} lainnya di atas)${ANSI.reset}`);
      }

      const end = Math.min(items.length, scrollOffset + maxVisible);
      for (let i = scrollOffset; i < end; i += 1) {
        const isCurrent = i === selected;
        const label = formatItem(items[i], i, isCurrent);
        if (isCurrent) {
          lines.push(`  ${ANSI.cyan}${ANSI.bold}❯ ${label}${ANSI.reset}`);
        } else {
          lines.push(`    ${label}`);
        }
      }

      const remainingBelow = items.length - end;
      if (remainingBelow > 0) {
        lines.push(`  ${ANSI.dim}↓ (${remainingBelow} lainnya di bawah)${ANSI.reset}`);
      }

      lines.push('');
      lines.push(`${ANSI.dim}${hint}${ANSI.reset}`);

      output.write(ANSI.clearScreen + lines.join('\n') + '\n');
    };

    const cleanup = () => {
      input.off('keypress', onKeypress);
      restoreTerminal(input, output);
      input.pause();
    };

    const finish = result => {
      cleanup();
      resolve(result);
    };

    const onKeypress = (str, key = {}) => {
      if (key.ctrl && key.name === 'c') {
        finish({action: 'cancel'});
        return;
      }
      if (key.name === 'escape' || str === 'q' || str === 'Q') {
        finish({action: 'cancel'});
        return;
      }
      if (allowRescan && (str === 'r' || str === 'R')) {
        finish({action: 'rescan'});
        return;
      }
      if (key.name === 'up' || str === 'k') {
        selected = (selected - 1 + items.length) % items.length;
        render();
        return;
      }
      if (key.name === 'down' || str === 'j') {
        selected = (selected + 1) % items.length;
        render();
        return;
      }
      if (key.name === 'home') {
        selected = 0;
        render();
        return;
      }
      if (key.name === 'end') {
        selected = items.length - 1;
        render();
        return;
      }
      if (key.name === 'return' || key.name === 'enter') {
        finish({action: 'select', index: selected, item: items[selected]});
      }
    };

    output.write(ANSI.hideCursor);
    input.setRawMode(true);
    input.resume();
    input.on('keypress', onKeypress);
    render();
  });

/**
 * Waits for single key commands while the QR server is active.
 * Returns 'back' (when 'b' pressed) or 'quit' (when 'q'/Esc/Ctrl+C pressed).
 */
export const waitForServerKey = ({
  allowBack = true,
  onKey,
  signal,
  input = process.stdin,
  output = process.stdout,
} = {}) =>
  new Promise(resolve => {
    if (!input.isTTY) {
      const onAbort = () => resolve('quit');
      if (signal) {
        if (signal.aborted) {
          resolve('quit');
          return;
        }
        signal.addEventListener('abort', onAbort, {once: true});
      }
      return;
    }

    ensureKeypress(input);

    const cleanup = () => {
      input.off('keypress', onKeypress);
      if (signal) signal.removeEventListener('abort', onAbort);
      restoreTerminal(input, output);
      input.pause();
    };

    const finish = action => {
      cleanup();
      resolve(action);
    };

    const onAbort = () => finish('quit');

    const onKeypress = (str, key = {}) => {
      if ((key.ctrl && key.name === 'c') || key.name === 'escape' || str === 'q' || str === 'Q') {
        finish('quit');
        return;
      }
      if (allowBack && (str === 'b' || str === 'B')) {
        finish('back');
        return;
      }
      if (typeof onKey === 'function') {
        onKey(str, key);
      }
    };

    if (signal?.aborted) {
      resolve('quit');
      return;
    }
    if (signal) {
      signal.addEventListener('abort', onAbort, {once: true});
    }

    input.setRawMode(true);
    input.resume();
    input.on('keypress', onKeypress);
  });

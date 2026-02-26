import * as vscode from 'vscode';
import { execFile } from 'child_process';
import { homedir } from 'os';
import { join } from 'path';

const SCRIPT_PATH = join(homedir(), '.claude', 'statusline', 'usage-status.sh');
const REFRESH_INTERVAL_MS = 60_000;

let statusBarItem: vscode.StatusBarItem;
let timer: ReturnType<typeof setInterval> | undefined;

function refresh(): void {
  execFile('bash', [SCRIPT_PATH], { timeout: 10_000 }, (err, stdout) => {
    const text = stdout?.trim();
    statusBarItem.text = `$(sparkle) Claude: ${err || !text ? '--' : `${text}`}`;
    statusBarItem.show();
  });
}

export function activate(context: vscode.ExtensionContext) {
  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  statusBarItem.tooltip = 'Claude Code Usage — Click to focus';
  statusBarItem.command = 'claude-vscode.focus';
  context.subscriptions.push(statusBarItem);

  refresh();
  timer = setInterval(refresh, REFRESH_INTERVAL_MS);

  const cmd = vscode.commands.registerCommand('claude-status.refresh', refresh);
  context.subscriptions.push(cmd);
}

export function deactivate() {
  if (timer) {
    clearInterval(timer);
    timer = undefined;
  }
}

import { logger } from '@/ui/logger';
import { spawnWithTerminalGuard } from '@/utils/spawnWithTerminalGuard';

export function filterResumeArgs(args: string[]): string[] {
    const result: string[] = [];
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === '--resume' || arg === '-r') {
            if (args[i + 1] && !args[i + 1].startsWith('-')) {
                i += 1;
            }
            logger.debug('[GrokLocal] Filtered resume flag - session managed by hapi');
            continue;
        }
        result.push(arg);
    }
    return result;
}

export async function grokLocal(opts: {
    path: string;
    sessionId: string | null;
    abort: AbortSignal;
    model?: string | null;
    yolo?: boolean;
    grokArgs?: string[];
}): Promise<void> {
    const args: string[] = [];

    if (opts.yolo) {
        args.push('--yolo', '--always-approve');
    }
    if (opts.sessionId) {
        args.push('--resume', opts.sessionId);
    }
    if (opts.model) {
        args.push('--model', opts.model);
    }
    if (opts.grokArgs) {
        args.push(...filterResumeArgs(opts.grokArgs));
    }

    logger.debug(`[GrokLocal] Spawning grok with args: ${JSON.stringify(args)}`);

    await spawnWithTerminalGuard({
        command: 'grok',
        args,
        cwd: opts.path,
        env: process.env,
        signal: opts.abort,
        shell: process.platform === 'win32',
        logLabel: 'GrokLocal',
        spawnName: 'grok',
        installHint: 'Grok Build CLI (curl -fsSL https://x.ai/cli/install.sh | bash)',
        includeCause: true,
        logExit: true
    });
}

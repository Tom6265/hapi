import { AcpSdkBackend } from '@/agent/backends/acp';

function filterEnv(env: NodeJS.ProcessEnv): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(env)) {
        if (value !== undefined) {
            result[key] = value;
        }
    }
    return result;
}

export function createGrokBackend(opts: {
    model?: string;
    permissionMode?: string;
}): AcpSdkBackend {
    const yolo = opts.permissionMode === 'yolo';
    const args: string[] = [];

    // Grok Build CLI accepts --yolo as a top-level shorthand. Keep it before
    // the `agent` subcommand so HAPI's yolo switch opens the same Grok mode.
    if (yolo) {
        args.push('--yolo');
    }

    args.push('agent');

    if (opts.model) {
        args.push('--model', opts.model);
    }

    // The ACP agent help documents --always-approve for automatic tool approval.
    // Passing both --yolo and --always-approve is accepted by Grok 0.2.x and
    // makes the intent explicit for agent stdio sessions.
    if (yolo) {
        args.push('--always-approve');
    }

    args.push('stdio');

    return new AcpSdkBackend({
        command: 'grok',
        args,
        env: filterEnv(process.env)
    });
}

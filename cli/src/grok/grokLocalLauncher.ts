import { grokLocal } from './grokLocal';
import { GrokSession } from './session';
import type { PermissionMode } from './types';
import { BaseLocalLauncher } from '@/modules/common/launcher/BaseLocalLauncher';

function isYolo(mode: PermissionMode | undefined): boolean {
    return mode === 'yolo';
}

export async function grokLocalLauncher(session: GrokSession): Promise<'switch' | 'exit'> {
    if (session.sessionId) {
        session.onSessionFound(session.sessionId);
    }

    const launcher = new BaseLocalLauncher({
        label: 'grok-local',
        failureLabel: 'Local Grok process failed',
        queue: session.queue,
        rpcHandlerManager: session.client.rpcHandlerManager,
        startedBy: session.startedBy,
        startingMode: session.startingMode,
        launch: async (abortSignal) => {
            await grokLocal({
                path: session.path,
                sessionId: session.sessionId,
                abort: abortSignal,
                model: session.getModel(),
                yolo: isYolo(session.getPermissionMode() as PermissionMode | undefined),
                grokArgs: session.grokArgs
            });
        },
        sendFailureMessage: (message) => {
            session.sendSessionEvent({ type: 'message', message });
        },
        recordLocalLaunchFailure: (message, exitReason) => {
            session.recordLocalLaunchFailure(message, exitReason);
        }
    });

    const result = await launcher.run();
    return result === 'exit' ? 'exit' : 'switch';
}

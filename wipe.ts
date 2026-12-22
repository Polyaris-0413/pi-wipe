import { rm } from "node:fs/promises";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export default function (pi: ExtensionAPI) {
	pi.registerCommand("wipe", {
		description: "Delete this session and start a new one",
		handler: async (_args, ctx) => {
			const sessionFile = ctx.sessionManager.getSessionFile();

			const result = await ctx.newSession({
				withSession: async (newCtx) => {
					let message = "✓ New session started";
					let type: "info" | "error" = "info";
					if (sessionFile) {
						try {
							await rm(sessionFile);
							message = "✓ New session started, old session permanently deleted";
						} catch (error) {
							if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
								message = "New session started, but the old session could not be deleted";
								type = "error";
							}
						}
					}
					newCtx.ui.notify(message, type);
				},
			});

			if (result.cancelled) {
				ctx.ui.notify("Wipe cancelled", "info");
			}
		},
	});
}

import fs from "node:fs";
import path from "node:path";
import { Collection, Events } from "discord.js";
import type { SlashCommand } from "#bot/types";
import { setClient } from "#bot/client";
import { logger, Log } from "#shared/log";
import { GlobalFonts } from "@napi-rs/canvas";
import { BackgroundPatternRegistry } from "#bot/ui/patterns/BackgroundPatternRegistry";
import { AvatarDecorationRegistry } from "#bot/ui/patterns/AvatarDecorationRegistry";
import { startApiServer, stopApiServer } from "#api/server";
import { sequelize } from "#core/database/Database";
import "#core/database/Social";
import { migrateAdminAuditLogsV2 } from "#core/database/migrations/AdminAuditLogsV2";
import { migrateAdminAuditLogsV3 } from "#core/database/migrations/AdminAuditLogsV3";
import { migrateAdminAuditLogsV4 } from "#core/database/migrations/AdminAuditLogsV4";
import { migrateAdminAuditLogsV5 } from "#core/database/migrations/AdminAuditLogsV5";
import { migrateGangRecruitment } from "#core/database/migrations/GangRecruitment";
import { migrateGangDepositCooldowns } from "#core/database/migrations/GangDepositCooldowns";
import { migrateNotificationHistoryTypes } from "#core/database/migrations/NotificationHistoryTypes";
import { Dashboard } from "#core/models/Dashboard";
import { cleanupActiveEscapes, Prison } from "#core/models/Prison";
import { TimedAction } from "#core/models/TimedAction";
import { MultiplayerSession } from "#core/models/MultiplayerSession";
import { NotificationHistory } from "#core/models/NotificationHistory";
import { Chat } from "#core/models/Chat";
import { initializeMultiplayerSessionDiscordBridge } from "#bot/utils/multiplayerSessionDiscordBridge";

const client = setClient();
const stopMultiplayerSessionDiscordBridge = initializeMultiplayerSessionDiscordBridge();

process.on("unhandledRejection", (reason) => {
	logger.error("Unhandled Rejection at Promise", reason);
});

process.on("uncaughtException", (err) => {
	logger.error("Uncaught Exception thrown", err);
});

client.on(Events.Error, (error) => {
	logger.error("Discord Client Error:", error);
});

client.on(Events.ShardError, (error, shardId) => {
	logger.error(`Discord Shard ${shardId} Error (Network issue):`, error);
});

client.on(Events.ShardDisconnect, (event, shardId) => {
	logger.warn(`Discord Shard ${shardId} Disconnected (Code: ${event.code}, Reason: ${event.reason || "None"}). Waiting to reconnect...`);
});

client.on(Events.ShardReconnecting, (shardId) => {
	logger.info(`Discord Shard ${shardId} Reconnecting to Discord Gateway...`);
});

client.on(Events.ShardResume, (shardId, replayedEvents) => {
	logger.info(`Discord Shard ${shardId} Successfully Resumed. Replayed ${replayedEvents} events.`);
});

const handleExit = async (signal: string) => {
	logger.info(`Received ${signal}. Shutting down gracefully...`);
	cleanupActiveEscapes();
	TimedAction.Stop();
	NotificationHistory.Stop();
	stopMultiplayerSessionDiscordBridge();
	let exitCode = 0;
	try {
		await MultiplayerSession.Stop();
	}
	catch (error) {
		logger.error("Failed to abort multiplayer sessions during shutdown:", error);
		exitCode = 1;
	}
	try {
		await stopApiServer();
	}
	catch (error) {
		logger.error("Failed to stop API server during shutdown:", error);
		exitCode = 1;
	}
	finally {
		await client.destroy();
	}
	process.exit(exitCode);
};

for (const signal of ["SIGINT", "SIGTERM"] as const) {
	process.on(signal, () => {
		void handleExit(signal).catch(error => {
			logger.error(`Failed to shut down after ${signal}:`, error);
			process.exit(1);
		});
	});
}

process.loadEnvFile();

// Events
const eventsPath = path.join(__dirname, "bot", "events");
const eventFiles = fs.readdirSync(eventsPath).filter((file: string) => (file.endsWith(".ts") || file.endsWith(".js")) && !file.endsWith(".d.ts") && !file.endsWith(".map"));

for (const file of eventFiles) {
	const filePath = path.join(eventsPath, file);
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const event = require(filePath);

	if (event.once) {
		client.once(event.name, (...args: never[][]) => event.execute(...args));
	}
	else {
		client.on(event.name, (...args: never[][]) => event.execute(...args));
	}
	logger.info(`Event ${file} loaded`);
}

// Cooldowns
client.cooldowns = new Collection<string, Collection<string, number>>();
// Commands
client.commands = new Collection<string, SlashCommand>();
// Users Last Commands
client.userLastCommand = new Collection<string, number>();
// Users Last Sync
client.userLastSync = new Collection<string, number>();
// Gang Invites
client.invites = new Collection<number, Collection<string, number>>();

const foldersPath = path.join(__dirname, "bot", "commands");
const commandFolders = fs.readdirSync(foldersPath);

for (const folder of commandFolders) {
	const commandsPath = path.join(foldersPath, folder);
	const commandFiles = fs.readdirSync(commandsPath).filter((file: string) => (file.endsWith(".ts") || file.endsWith(".js")) && !file.endsWith(".d.ts") && !file.endsWith(".map"));

	for (const file of commandFiles) {
		const filePath = path.join(commandsPath, file);
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const command: SlashCommand = require(filePath);
		// Set a new item in the Collection with the key as the command name and the value as the exported module
		if ("data" in command && "execute" in command) {
			client.commands.set(command.data.name, command);
			logger.info(`Command ${file} loaded`);

		}
		else {
			Log.Warning(`The command at ${filePath} is missing a required "data" or "execute" property.`);
		}
	}
}

const token = process.env.NODE_ENV === "DEV" ? process.env.TOKEN_DEV : process.env.TOKEN;

const fontLoaded = GlobalFonts.registerFromPath(
	path.join(process.cwd(), "src", "bot", "ui", "assets", "fonts", "Inter.ttf"),
	"Inter",
);

logger.info(`Loaded Inter font with ${fontLoaded ? "Success" : "Error"}`);

const fontSemiBoldLoaded = GlobalFonts.registerFromPath(
	path.join(process.cwd(), "src", "bot", "ui", "assets", "fonts", "InterSemiBold.ttf"),
	"InterSemiBold",
);

logger.info(`Loaded InterSemiBold font with ${fontSemiBoldLoaded ? "Success" : "Error"}`);

const fontBoldLoaded = GlobalFonts.registerFromPath(
	path.join(process.cwd(), "src", "bot", "ui", "assets", "fonts", "InterBold.ttf"),
	"InterBold",
);

logger.info(`Loaded InterBold font with ${fontBoldLoaded ? "Success" : "Error"}`);

BackgroundPatternRegistry.initialize().catch(err => {
	Log.Error(`Failed to initialize background patterns: ${err}`);
});

AvatarDecorationRegistry.initialize().catch(err => {
	Log.Error(`Failed to initialize avatar decoration frames: ${err}`);
});

async function startApplication() {
	await sequelize.sync();
	await migrateAdminAuditLogsV2();
	await migrateAdminAuditLogsV3();
	await migrateAdminAuditLogsV4();
	await migrateAdminAuditLogsV5();
	await migrateGangRecruitment();
	await migrateGangDepositCooldowns();
	await migrateNotificationHistoryTypes();
	await NotificationHistory.Initialize();
	await Chat.Initialize();
	await Prison.Initialize();
	await MultiplayerSession.Initialize();
	await TimedAction.Initialize();
	await Dashboard.Initialize();
	await Promise.all([
		startApiServer().catch((err) => {
			Log.Error(`Failed to start Admin API Server: ${err}`);
		}),
		client.login(token)
			.then(() => logger.info(`Cross Roads Reborn Online! ENV: ${process.env.NODE_ENV}`))
			.catch((err) => logger.error("Failed to login to Discord:", err)),
	]);
}

startApplication().catch((err) => {
	logger.error("Failed to initialize application:", err);
});

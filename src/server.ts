import { app } from './app';
import { config } from './config';

const SHUTDOWN_TIMEOUT_MS = 10_000;

const server = app.listen(config.port, () => {
	console.log(`Server listening on port ${config.port}`);
});

function shutdown(signal: NodeJS.Signals): void {
	console.log(`${signal} received, shutting down gracefully`);

	// Stop accepting new connections; in-flight requests are allowed to finish.
	server.close((err) => {
		if (err) {
			console.error('Error during shutdown', err);
			process.exit(1);
		}
		console.log('Server closed');
		process.exit(0);
	});

	// Close idle keep-alive connections so they don't hold the server open.
	server.closeIdleConnections();

	// Force exit if connections don't drain in time.
	setTimeout(() => {
		console.error('Shutdown timed out, forcing exit');
		process.exit(1);
	}, SHUTDOWN_TIMEOUT_MS).unref();
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

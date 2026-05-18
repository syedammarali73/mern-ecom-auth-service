import app from './app.js';
import { Config } from './config/index.js';
import logger from './config/logger.js';
import { initDB } from './db/index.js';

const startServer = async (): Promise<void> => {
    const PORT = Config.PORT;
    try {
        await initDB();
        app.listen(PORT, () => {
            logger.info('Server listening on port', { port: PORT });
        });
    } catch (err) {
        logger.error('Failed to start server', {
            error: err,
        });

        process.exit(1);
    }
};

startServer().catch((err) => {
    logger.error('Unhandled startup error', {
        error: err,
    });

    process.exit(1);
});

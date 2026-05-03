import app from './app.js';
import { Config } from './config/index.js';
import logger from './config/logger.js';
import { initDB } from './db/index.js';

const startServer = () => {
    const PORT = Config.PORT;
    try {
        app.listen(PORT, () => {
            initDB();
            logger.info('Server listening on port', { port: PORT });
        });
    } catch (err) {
        process.exit(1);
    }
};

startServer();

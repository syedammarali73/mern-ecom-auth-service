import express, {
    type NextFunction,
    type Request,
    type Response,
} from 'express';
import type { HttpError } from 'http-errors';
import logger from './config/logger.js';
import authRouter from './routes/auth.js';

const app = express();

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
    res.send('Welcome to auth service');
});

app.use('/auth', authRouter);

// Global Error Handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: HttpError, req: Request, res: Response, next: NextFunction) => {
    logger.error(err.message);
    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        errors: [
            {
                type: err.name,
                msg: err.message,
                path: '',
                location: '',
            },
        ],
    });
});

export default app;

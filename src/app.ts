import express, {
    type NextFunction,
    type Request,
    type Response,
} from 'express';
import type { HttpError } from 'http-errors';
import logger from './config/logger.js';
import authRouter from './routes/auth.js';
import tenantRouter from './routes/tenant.js';
import userRouter from './routes/users.js';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import cors from 'cors';
import { Config } from './config/index.js';

const app = express();

app.disable('x-powered-by');

app.use(
    cors({
        origin: Config.URL_ORIGIN,
        credentials: true,
    }),
);
app.use(express.json());
app.use(cookieParser());
app.use(
    express.static(path.join(process.cwd(), 'public'), { dotfiles: 'allow' }),
);

app.get('/', (req: Request, res: Response) => {
    res.send('Welcome to auth service');
});

app.use('/auth', authRouter);
app.use('/tenants', tenantRouter);
app.use('/users', userRouter);

// Global Error Handler
app.use((err: HttpError, req: Request, res: Response, next: NextFunction) => {
    logger.error(err.message);
    const statusCode = err.statusCode || err.status || 500;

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

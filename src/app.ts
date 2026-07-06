import express, { type Request, type Response } from 'express';

import authRouter from './routes/auth.js';
import tenantRouter from './routes/tenant.js';
import userRouter from './routes/users.js';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import cors from 'cors';
import { Config } from './config/index.js';
import { globalErrorHandler } from './middlewares/globalErrorHandler.js';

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

app.use(globalErrorHandler);

export default app;

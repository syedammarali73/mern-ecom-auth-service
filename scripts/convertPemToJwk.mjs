import fs from 'node:fs';
import { importSPKI, exportJWK } from 'jose';

const publicKeyPem = fs.readFileSync('./certs/public.pem', 'utf8');

const key = await importSPKI(publicKeyPem, 'RS256');

const jwk = await exportJWK(key);

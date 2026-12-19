import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
    throw new Error('DATABASE_URL belum diatur di environment.');
}

export default defineConfig({
    dialect: 'mysql',
    schema: './src/db/schema/index.ts',
    out: './drizzle',
    dbCredentials: {
        url: databaseUrl,
    },
});

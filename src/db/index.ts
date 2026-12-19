import { drizzle, type MySql2Database } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema';

type AppDatabase = MySql2Database<typeof schema>;

const globalForDb = globalThis as unknown as {
    mysqlPool?: mysql.Pool;
    appDb?: AppDatabase;
};

export function getPool(): mysql.Pool {
    if (globalForDb.mysqlPool) {
        return globalForDb.mysqlPool;
    }
    const url = process.env.DATABASE_URL;
    if (!url) {
        throw new Error('DATABASE_URL belum diatur di environment.');
    }
    const pool = mysql.createPool({
        uri: url,
        connectionLimit: 5,
        waitForConnections: true,
        queueLimit: 0,
    });
    globalForDb.mysqlPool = pool;
    return pool;
}

function getDb(): AppDatabase {
    if (!globalForDb.appDb) {
        globalForDb.appDb = drizzle({ client: getPool(), schema, mode: 'default' });
    }
    return globalForDb.appDb;
}

export const db: AppDatabase = new Proxy({} as AppDatabase, {
    get(_target, prop, receiver) {
        const instance = getDb();
        const value = Reflect.get(instance, prop, receiver);
        return typeof value === 'function' ? value.bind(instance) : value;
    },
});

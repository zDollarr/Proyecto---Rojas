import * as SQLite from 'expo-sqlite';
import { Product } from './ProductService';

const db = SQLite.openDatabaseSync('josslife.db');

export const initDatabase = async () => {
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS products_cache (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        image TEXT,
        category TEXT
      );
    `);
    console.log('Base de datos SQLite inicializada');
  } catch (error) {
    console.log('Error al inicializar SQLite:', error);
  }
};

export const saveProductsToSQLite = async (products: Product[]) => {
  try {
    await db.execAsync(`DELETE FROM products_cache;`);

    for (const product of products) {
      await db.runAsync(
        `INSERT INTO products_cache (id, name, price, image, category)
         VALUES (?, ?, ?, ?, ?);`,
        [
          product.id,
          product.name,
          product.price,
          product.image ?? '',
          product.category ?? ''
        ]
      );
    }

    console.log('Productos guardados en SQLite');
  } catch (error) {
    console.log('Error guardando productos en SQLite:', error);
  }
};

export const getProductsFromSQLite = async (): Promise<Product[]> => {
  try {
    const result = await db.getAllAsync(
      `SELECT * FROM products_cache;`
    );

    return result as Product[];
  } catch (error) {
    console.log('Error leyendo productos desde SQLite:', error);
    return [];
  }
};
import { useState, useEffect, useCallback } from 'react';
import { ProductService, Product } from '../services/ProductService';
import { initDatabase, saveProductsToSQLite, getProductsFromSQLite } from '../services/sqliteService';

export const useProductViewModel = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null)

  const fetchProducts = useCallback(async () => {
    try {
      const data = await ProductService.getAllProducts();

      setProducts(data);
      setError(null);

      // Guardar copia local en SQLite
      await saveProductsToSQLite(data);
    } catch (err) {
      console.error("Error en ViewModel:", err);

      // Si falla Firebase, intentar leer desde SQLite
      const localProducts = await getProductsFromSQLite();

      if (localProducts.length > 0) {
        setProducts(localProducts);
        setError('Mostrando productos guardados localmente');
      } else {
        setError('No se pudieron cargar los productos');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const setup = async () => {
      await initDatabase();
      await fetchProducts();
    };

    setup();
  }, [fetchProducts]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  return {
    products,
    loading,
    refreshing,
    error,
    onRefresh,
  };
};
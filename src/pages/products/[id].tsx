import React from 'react';
import { GetServerSideProps } from 'next';
import { useRouter } from 'next/router';
import { Container, Typography, CircularProgress, Alert, Box, Button, Grid, Paper, Chip } from '@mui/material';
import { wrapper } from '@/store/store';
import { api } from '@/store/api';
import { useAuth } from '@/hooks/useAuth';
import { useAddToCartMutation } from '@/store/api';
import type { Product } from '@/types';

export const getServerSideProps: GetServerSideProps = wrapper.getServerSideProps(
  (store) => async (context) => {
    const { id } = context.params!;
    try {
      const result = await store.dispatch(api.endpoints.getProductById.initiate(id as string));
      await Promise.all(store.dispatch(api.util.getRunningQueriesThunk()));
      if (!result.data) {
        return { notFound: true };
      }
      return {
        props: {
          initialProduct: result.data,
        },
      };
    } catch {
      return { notFound: true };
    }
  }
);

interface ProductDetailPageProps {
  initialProduct: Product;
}

const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ initialProduct }) => {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const { data: product, error, isLoading } = api.useGetProductByIdQuery(id as string, {
    skip: !id,
    initialData: initialProduct,
  });
  const [addToCart, { isLoading: isAdding }] = useAddToCartMutation();

  if (isLoading) return <CircularProgress />;
  if (error || !product) return <Alert severity="error">Товар не найден</Alert>;

  const handleAddToCart = async () => {
    try {
      await addToCart({ productId: product.id }).unwrap();
      router.push('/cart');
    } catch (err: any) {
      console.error('Ошибка добавления в корзину', err);
      if (err.status === 401) {
        alert('Необходимо авторизоваться');
      } else {
        alert('Ошибка при добавлении в корзину');
      }
    }
  };

  return (
    <Container>
      <Button onClick={() => router.back()} sx={{ mb: 2 }}>
        Назад
      </Button>
      <Paper sx={{ p: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <img
              src={product.images[0] || '/placeholder.png'}
              alt={product.name}
              style={{ width: '100%', borderRadius: 8 }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h4" gutterBottom>
              {product.name}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {product.description}
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Chip label={product.category} sx={{ mr: 1 }} />
              <Chip label={product.brand} sx={{ mr: 1 }} />
              <Chip label={`${product.power} BTU`} sx={{ mr: 1 }} />
              <Chip
                label={product.inStock ? 'В наличии' : 'Нет в наличии'}
                color={product.inStock ? 'success' : 'default'}
              />
            </Box>
            <Typography variant="h5" color="primary" sx={{ mb: 2 }}>
              {product.price.toLocaleString()} ₽
            </Typography>
            {user ? (
              <Button
                variant="contained"
                size="large"
                onClick={handleAddToCart}
                disabled={!product.inStock || isAdding}
              >
                {isAdding ? 'Добавление...' : 'Добавить в корзину'}
              </Button>
            ) : (
              <Button variant="outlined" size="large" onClick={() => router.push('/login')}>
                Войдите, чтобы купить
              </Button>
            )}
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default ProductDetailPage;
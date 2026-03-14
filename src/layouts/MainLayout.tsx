import React, { ReactNode } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Button,
  IconButton,
  Badge,
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/router';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { useAuth } from '@/hooks/useAuth';
import { useDispatch } from 'react-redux';
import styles from './MainLayout.module.scss';
import { logout } from '@/store/authSlice';
import { useGetCartQuery } from '@/store/api';
import { api } from '@/store/api';

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const dispatch = useDispatch();
  const router = useRouter();
  const { data: cartItems } = useGetCartQuery(undefined, { skip: !isAuthenticated });

  const handleLogout = () => {
    dispatch(logout());
    dispatch(api.util.resetApiState());
    router.push('/login');
  };

  const cartItemsCount = cartItems?.length || 0;

  return (
    <div className={styles.layout}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            <Link href="/" style={{ color: 'white', textDecoration: 'none' }}>
              Магазин кондиционеров
            </Link>
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {isAuthenticated ? (
              <>
                <Link href="/" passHref>
                  <Button color="inherit">Товары</Button>
                </Link>
                <Link href="/cart" passHref>
                  <IconButton color="inherit">
                    <Badge badgeContent={cartItemsCount} color="secondary">
                      <ShoppingCartIcon />
                    </Badge>
                  </IconButton>
                </Link>
                <Link href="/orders" passHref>
                  <Button color="inherit">Заказы</Button>
                </Link>
                <Link href="/profile" passHref>
                  <Button color="inherit">{user?.username}</Button>
                </Link>
                {user?.role === 'admin' && (
                  <>
                    <Link href="/admin/users" passHref>
                      <Button color="inherit">Пользователи</Button>
                    </Link>
                    <Link href="/admin/products" passHref>
                      <Button color="inherit">Управление товарами</Button>
                    </Link>
                  </>
                )}
                <Button color="inherit" onClick={handleLogout}>
                  Выйти
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" passHref>
                  <Button color="inherit">Войти</Button>
                </Link>
                <Link href="/register" passHref>
                  <Button color="inherit">Регистрация</Button>
                </Link>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" className={styles.container}>
        <Box className={styles.content}>{children}</Box>
      </Container>
    </div>
  );
};

export default MainLayout;
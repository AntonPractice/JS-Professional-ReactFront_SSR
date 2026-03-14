import React from 'react';
import { Container, Typography, CircularProgress, Alert } from '@mui/material';
import { useGetUsersQuery } from '@/store/api';
import UserList from '@/components/UserList/UserList';
import { ProtectedRoute } from '@/components/ProtectedRoute';

const AdminUsersPage: React.FC = () => {
  const { data: users, error, isLoading } = useGetUsersQuery();

  if (isLoading) return <CircularProgress />;
  if (error) return <Alert severity="error">Ошибка загрузки пользователей</Alert>;

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <Container>
        <Typography variant="h4" gutterBottom>
          Управление пользователями
        </Typography>
        <UserList
          users={users || []}
          isAdmin={true}
          onSelectUser={(user) => {
            console.log('Selected user:', user);
          }}
        />
      </Container>
    </ProtectedRoute>
  );
};

export default AdminUsersPage;
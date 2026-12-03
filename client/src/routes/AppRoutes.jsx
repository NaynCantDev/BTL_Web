import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute, GuestRoute } from './ProtectedRoute';
import Layout from '../components/layout/Layout';

import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';
import ForbiddenPage from '../pages/ForbiddenPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ProfilePage from '../pages/user/ProfilePage';
import FavoritesPage from '../pages/user/FavoritesPage';
import RecipeListPage from '../pages/recipes/RecipeListPage';
import RecipeDetailPage from '../pages/recipes/RecipeDetailPage';
import RecipeFormPage from '../pages/recipes/RecipeFormPage';
import MyRecipesPage from '../pages/recipes/MyRecipesPage';
import MealPlanPage from '../pages/mealplan/MealPlanPage';
import ShoppingListPage from '../pages/mealplan/ShoppingListPage';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminRecipesPage from '../pages/admin/AdminRecipesPage';
import AdminReviewsPage from '../pages/admin/AdminReviewsPage';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage';

// SƠ ĐỒ ROUTE CỦA TOÀN BỘ ỨNG DỤNG
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* ===== KHÁCH: ai cũng xem được ===== */}
        <Route path="/" element={<HomePage />} />
        <Route path="/recipes" element={<RecipeListPage />} />
        <Route path="/recipes/:id" element={<RecipeDetailPage />} />

        {/* ===== CHỈ KHÁCH (đã đăng nhập thì bị chuyển đi) ===== */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* ===== THÀNH VIÊN (và Admin): phải đăng nhập ===== */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/my-recipes" element={<MyRecipesPage />} />
          <Route path="/recipes/new" element={<RecipeFormPage />} />
          <Route path="/recipes/:id/edit" element={<RecipeFormPage />} />
          <Route path="/meal-plan" element={<MealPlanPage />} />
          <Route path="/shopping-list" element={<ShoppingListPage />} />
        </Route>

        {/* ===== ADMIN ===== */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']} />}>
          <Route index element={<AdminDashboard />} />
          <Route path="recipes" element={<AdminRecipesPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
        </Route>

        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

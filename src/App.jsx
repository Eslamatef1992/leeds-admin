import { Navigate, Route, Routes } from 'react-router-dom';
import { getToken } from './api';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import ProductForm from './pages/ProductForm';
import Downloads from './pages/Downloads';
import Messages from './pages/Messages';
import Settings from './pages/Settings';
import Admins from './pages/Admins';
import Lists from './pages/Lists';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import BannerPage from './pages/BannerPage';
import HomePage from './pages/HomePage';

function Private({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Private><Layout /></Private>}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/:id" element={<ProductForm />} />
        <Route path="downloads" element={<Downloads />} />
        <Route path="messages" element={<Messages />} />
        <Route path="settings" element={<Settings />} />
        <Route path="lists" element={<Lists />} />
        <Route path="about-page" element={<AboutPage />} />
        <Route path="contact-page" element={<ContactPage />} />
        <Route path="banner" element={<BannerPage />} />
        <Route path="home-page" element={<HomePage />} />
        <Route path="admins" element={<Admins />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

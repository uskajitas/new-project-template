import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { UserProvider } from './auth/UserContext';
import RequireAuth from './auth/RequireAuth';
import RequireAdmin from './auth/RequireAdmin';
import Layout from '@skin/shell/Layout';
import { Backdrop } from '@skin/effects/Backdrop';
import { TooltipLayer } from '@skin/tooltips/TooltipLayer';
import { ThemeDocProvider as LookProvider } from '@skin/look/ThemeContext';
import { appShell } from './app_setup';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Home from './pages/Home';
import { SkinProvider } from '@widget_manager/widget_manager';
import { appSkin } from './skin';

const Users = lazy(() => import('./pages/Users'));
const Profile = lazy(() => import('./pages/Profile'));
const SourceCode = lazy(() => import('@skin/code/SourceCode'));

const App: React.FC = () => {
  return (
    <SkinProvider skin={appSkin}>
      <AuthProvider>
        <TooltipLayer />
        <UserProvider>
          <Routes>
            <Route
              path="/"
              element={
                <LookProvider scope="landing">
                  <Backdrop />
                  <Landing />
                </LookProvider>
              }
            />
            <Route
              path="/login"
              element={
                <>
                  <Backdrop />
                  <Login />
                </>
              }
            />
            <Route
              element={
                <RequireAuth>
                  <Backdrop />
                  <Layout setup={appShell} />
                </RequireAuth>
              }
            >
              <Route
                path="/source-code/:tab?"
                element={
                  <Suspense fallback={null}>
                    <SourceCode />
                  </Suspense>
                }
              />
              <Route path="/home" element={<Home />} />
              <Route path="/profile" element={<Profile />} />
              <Route
                path="/users"
                element={
                  <RequireAdmin>
                    <Suspense fallback={null}>
                      <Users />
                    </Suspense>
                  </RequireAdmin>
                }
              />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </UserProvider>
      </AuthProvider>
    </SkinProvider>
  );
};

export default App;

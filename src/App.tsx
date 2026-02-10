import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { hydrateFromFirestore } from './services/storage';
import HomePage from './pages/HomePage';
import WorkoutPage from './pages/WorkoutPage';
import FeedbackPage from './pages/FeedbackPage';
import LoginPage from './pages/LoginPage';
import './styles/index.scss';

function AppRoutes() {
  const { user, loading } = useAuth();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (user) {
      hydrateFromFirestore(user.uid).then(() => setHydrated(true));
    } else {
      setHydrated(false);
    }
  }, [user]);

  if (loading || (user && !hydrated)) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/workout" element={<WorkoutPage />} />
      <Route path="/feedback" element={<FeedbackPage />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app">
          <AppRoutes />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

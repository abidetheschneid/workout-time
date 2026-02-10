import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const { signIn } = useAuth();

  return (
    <div className="login-page">
      <div className="login-content">
        <img src="assets/images/workout-time-logo-vertical.png" alt="Workout Time" />
        <p className="login-subtitle">Your personal workout generator</p>
        <button className="google-sign-in-btn" onClick={signIn}>
          Sign in with Google
        </button>
      </div>
    </div>
  );
}

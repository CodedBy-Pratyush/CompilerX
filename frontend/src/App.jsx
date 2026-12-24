import "./App.css";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import NoPage from "./pages/NoPage";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import Editor from "./pages/Editor";
import PracticeList from "./dsa/pages/PracticeList";
import ProblemPage from "./dsa/pages/ProblemPage";
import { AuthProvider, useAuth } from "./context/AuthContext";

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <RouteHandler />
    </BrowserRouter>
  </AuthProvider>
);

// Logged-in users see the app pages; others are sent to /login.
// Login/SignUp do the opposite: logged-in users go to Home.
const RouteHandler = () => {
  const { isLoggedIn, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen bg-bg text-muted">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={isLoggedIn ? <Home /> : <Navigate to="/login" />} />
      <Route path="/signUp" element={isLoggedIn ? <Navigate to="/" /> : <SignUp />} />
      <Route path="/login" element={isLoggedIn ? <Navigate to="/" /> : <Login />} />
      <Route path="/editor/:id" element={isLoggedIn ? <Editor /> : <Navigate to="/login" />} />
      <Route path="/practice" element={isLoggedIn ? <PracticeList /> : <Navigate to="/login" />} />
      <Route path="/practice/:slug" element={isLoggedIn ? <ProblemPage /> : <Navigate to="/login" />} />
      <Route path="*" element={<NoPage />} />
    </Routes>
  );
};

export default App;

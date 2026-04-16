import { Navigate, Route, BrowserRouter as Router, Routes, useLocation } from 'react-router-dom';

// Context
import { NotificationProvider } from './components/ui/NotificationProvider';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';

// Components
import DashboardRouter from './components/DashboardRouter';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ui/ErrorBoundary';
import ToastContainer from './components/ui/ToastContainer';

// Page Components
import AboutPage from './pages/AboutPage';
import AIAnalytics from './pages/AIAnalytics';
import AIChat from './pages/AIChat';
import AIChatInstancePage from './pages/AIChatInstancePage';
import AICoursesPage from './pages/AICoursesPage';
import AISessionsPage from './pages/AISessionsPage';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import AvailabilityBookingPage from './pages/AvailabilityBookingPage';
import BecomeTutorPage from './pages/BecomeTutorPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import BookingSystemPage from './pages/BookingSystemPage';
import BookSessionPage from './pages/BookSessionPage';
import BundleSelectionPage from './pages/BundleSelectionPage';
import BundleDialectSelectPage from './pages/BundleDialectSelectPage';
import ChatPage from './pages/ChatPage';
import CheckoutPage from './pages/CheckoutPage';
import CourseDetailPage from './pages/CourseDetailPage';
import CoursesPage from './pages/CoursesPage';
import { DialectBundlesPage } from './pages/DialectBundlesPage';
import DialectSelectionPage from './pages/DialectSelectionPage';
import HomePage from './pages/LahjaLanding';
import MySessionsPage from './pages/MySessionsPage';
import NotFoundPage from './pages/NotFoundPage';
import PricingPage from './pages/PricingPage';
import ProfilePage from './pages/ProfilePage';
import SessionCreditsPage from './pages/SessionCreditsPage';
import TutorApplicationSuccessPage from './pages/TutorApplicationSuccessPage';
import TutoringBookingPage from './pages/TutoringBookingPage';
import TutorSelectionPage from './pages/TutorSelectionPage';
import DailyLoopPage from './pages/DailyLoopPage';
// Lahja System Pages
import LahjaDialectSelectionPage from './pages/lahja/LahjaDialectSelectionPage';
import LahjaMyLearningPage from './pages/lahja/LahjaMyLearningPage';
import LahjaProductMarketplacePage from './pages/lahja/LahjaProductMarketplacePage';
import LahjaSessionBookingPage from './pages/lahja/LahjaSessionBookingPage';
import LahjaTeachersPage from './pages/lahja/LahjaTeachersPage';

function AppContent() {
  const location = useLocation();

  return (
    <ErrorBoundary>
      <ToastProvider>
        <NotificationProvider>
          <AuthProvider>
            <div className="App min-h-screen bg-gray-50 flex flex-col">
              {!(location.pathname === '/' ||
                location.pathname.startsWith('/login') ||
                location.pathname.startsWith('/register') ||
                location.pathname.startsWith('/signup') ||
                location.pathname.startsWith('/dashboard')) && <Navbar />}
              <main className="flex-1">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/signup" element={<Navigate to="/register" replace />} />
                  <Route path="/courses" element={<CoursesPage />} />
                  <Route path="/courses/:courseId" element={<CourseDetailPage />} />
                  <Route path="/pricing" element={<PricingPage />} />
                  <Route path="/about" element={<AboutPage />} />

                  {/* Tutor Application Routes */}
                  <Route path="/become-tutor" element={<BecomeTutorPage />} />
                  <Route path="/tutor-application-success" element={<TutorApplicationSuccessPage />} />
                  <Route
                    path="/lp-dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardRouter />
                      </ProtectedRoute>
                    }
                  />

                  {/* Protected Routes - Require Authentication */}
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardRouter />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dialect-selection"
                    element={
                      <ProtectedRoute>
                        <DialectSelectionPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bundle-selection"
                    element={
                      <ProtectedRoute>
                        <BundleSelectionPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bundle-dialect-select"
                    element={
                      <ProtectedRoute>
                        <BundleDialectSelectPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/checkout"
                    element={<CheckoutPage />}
                  />
                  <Route
                    path="/booking/select-tutor"
                    element={
                      <ProtectedRoute>
                        <TutorSelectionPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/booking/availability/:tutorId"
                    element={
                      <ProtectedRoute>
                        <AvailabilityBookingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/booking/confirmation"
                    element={
                      <ProtectedRoute>
                        <BookingConfirmationPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/booking"
                    element={
                      <ProtectedRoute>
                        <TutoringBookingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/booking-system"
                    element={
                      <ProtectedRoute>
                        <BookingSystemPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/chat"
                    element={
                      <ProtectedRoute>
                        <ChatPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/ai-chat"
                    element={
                      <ProtectedRoute>
                        <AIChat />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/daily-loop"
                    element={
                      <ProtectedRoute>
                        <DailyLoopPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/analytics"
                    element={
                      <ProtectedRoute>
                        <AIAnalytics />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-sessions"
                    element={
                      <ProtectedRoute>
                        <MySessionsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/book-session"
                    element={
                      <ProtectedRoute>
                        <BookSessionPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/ai-chat-sessions"
                    element={
                      <ProtectedRoute>
                        <AIChatInstancePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/ai-sessions"
                    element={
                      <ProtectedRoute>
                        <AISessionsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/ai-courses"
                    element={
                      <ProtectedRoute>
                        <AICoursesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/session-credits"
                    element={
                      <ProtectedRoute>
                        <SessionCreditsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dialect-bundles/:dialectId"
                    element={
                      <ProtectedRoute>
                        <DialectBundlesPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Lahja System Routes */}
                  <Route
                    path="/lahja/dialects"
                    element={
                      <ProtectedRoute>
                        <LahjaDialectSelectionPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/lahja/teachers"
                    element={
                      <ProtectedRoute>
                        <LahjaTeachersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/lahja/book/:teacherId"
                    element={
                      <ProtectedRoute>
                        <LahjaSessionBookingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/lahja/marketplace"
                    element={
                      <ProtectedRoute>
                        <LahjaProductMarketplacePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/lahja/my-learning"
                    element={
                      <ProtectedRoute>
                        <LahjaMyLearningPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Catch all route */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              {!location.pathname.startsWith('/dashboard') && !location.pathname.startsWith('/chat') && !location.pathname.startsWith('/login') && !location.pathname.startsWith('/register') && !location.pathname.startsWith('/signup') && <Footer />}
            </div>
            <ToastContainer />
          </AuthProvider>
        </NotificationProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
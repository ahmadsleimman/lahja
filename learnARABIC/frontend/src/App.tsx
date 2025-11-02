import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';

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
import AIAnalytics from './pages/AIAnalytics';
import AIChat from './pages/AIChat';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import AvailabilityBookingPage from './pages/AvailabilityBookingPage';
import BecomeTutorPage from './pages/BecomeTutorPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import BookingPage from './pages/BookingPage';
import BookingSystemPage from './pages/BookingSystemPage';
import BundleSelectionPage from './pages/BundleSelectionPage';
import ChatPage from './pages/ChatPage';
import CourseDetailPage from './pages/CourseDetailPage';
import CoursesPage from './pages/CoursesPage';
import DialectSelectionPage from './pages/DialectSelectionPage';
import HomePage from './pages/HomePagePro';
import MySessionsPage from './pages/MySessionsPage';
import NotFoundPage from './pages/NotFoundPage';
import PricingPage from './pages/PricingPage';
import ProfilePage from './pages/ProfilePageSimple';
import SessionCreditsPage from './pages/SessionCreditsPage';
import TutorApplicationSuccessPage from './pages/TutorApplicationSuccessPage';
import TutoringBookingPage from './pages/TutoringBookingPage';
import TutorSelectionPage from './pages/TutorSelectionPage';

function App() {
  return (
    <Router>
      <ErrorBoundary>
        <ToastProvider>
          <NotificationProvider>
            <AuthProvider>
              <div className="App min-h-screen bg-gradient-to-br from-neutral-50 to-emerald-50/20 flex flex-col">
                <Navbar />
                <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/courses/:courseId" element={<CourseDetailPage />} />
              <Route path="/pricing" element={<PricingPage />} />

              {/* Tutor Application Routes */}
              <Route path="/become-tutor" element={<BecomeTutorPage />} />
              <Route path="/tutor-application-success" element={<TutorApplicationSuccessPage />} />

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
                path="/analytics"
                element={
                  <ProtectedRoute>
                    <AIAnalytics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/booking-old"
                element={
                  <ProtectedRoute>
                    <BookingPage />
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
                path="/session-credits"
                element={
                  <ProtectedRoute>
                    <SessionCreditsPage />
                  </ProtectedRoute>
                }
              />

              {/* Catch all route */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
                </main>
                <Footer />
              </div>
              <ToastContainer />
            </AuthProvider>
          </NotificationProvider>
        </ToastProvider>
      </ErrorBoundary>
    </Router>
  );
}

export default App;
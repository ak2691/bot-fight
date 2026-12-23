import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import ActiveMatchProtectedRoute from './auth/ActiveMatchProtectedRoute'
import MatchProtectedRoute from './auth/MatchProtectedRoute.jsx'
import ProtectedRoute from './auth/ProtectedRoute'
import AdminRoute from './auth/AdminRoute.jsx'
import RouteErrorBoundary from './auth/RouteErrorBoundary.jsx'
import HomePage from './pages/home/HomePage'
import CustomLobbyPage from './pages/customLobby/CustomLobbyPage.jsx'
import Arena from './gameArena/Arena'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ServerErrorPage from './pages/ServerErrorPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import CreditsPage from './pages/credits/CreditsPage'
import PrivacyPage from './pages/legal/PrivacyPage.jsx'
import TermsPage from './pages/legal/TermsPage.jsx'
import AccessibilityPage from './pages/legal/AccessibilityPage.jsx'
import RouteAccessibility from './accessibility/RouteAccessibility.jsx'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import { loadAbilityCatalogue, loadConditionalCatalogue, loadMatch, loadProfile, loadProfileSearch, loadPuzzleBuilder, loadPuzzlePlay, loadPuzzles, loadTutorial } from './routeLoaders'
import MatchmakingProvider from './matchmaking/MatchmakingProvider'
import NotificationsProvider from './notifications/NotificationsProvider.jsx'
import ArenaLoadingScreen from './components/ArenaLoadingScreen'
import ArenaPresentationAssetsProvider from './gameArena/pixi/ArenaPresentationAssetsProvider.jsx'

const AbilityCataloguePage = lazy(loadAbilityCatalogue)
const ConditionalCataloguePage = lazy(loadConditionalCatalogue)
const GamePage = lazy(loadMatch)
const ProfilePage = lazy(loadProfile)
const ProfileSearchPage = lazy(loadProfileSearch)
const TutorialPage = lazy(loadTutorial)
const PuzzleListPage = lazy(loadPuzzles)
const PuzzlePlayPage = lazy(loadPuzzlePlay)
const PuzzleBuilderPage = lazy(loadPuzzleBuilder)
const ChatReportsPage = lazy(() => import('./pages/admin/ChatReportsPage.jsx'))

function App() {


  return (

    <BrowserRouter>
      <RouteAccessibility />
      <AuthProvider>
        <NotificationsProvider>
          <MatchmakingProvider>
            <ArenaPresentationAssetsProvider>
              <RouteErrorBoundary>
                <Suspense fallback={<ArenaLoadingScreen />}>
                  <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/error" element={<ServerErrorPage />} />
            <Route
              path="/home"
              element={(
                <ProtectedRoute allowGuest>
                  <ActiveMatchProtectedRoute>
                    <HomePage />
                  </ActiveMatchProtectedRoute>
                </ProtectedRoute>
              )}
            />
            <Route
              path="/credits"
              element={<CreditsPage />}
            />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/accessibility" element={<AccessibilityPage />} />
            <Route
              path="/practice"
              element={(
                <ProtectedRoute allowGuest>
                  <Arena />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/ability-catalogue"
              element={(
                <ProtectedRoute allowGuest>
                  <AbilityCataloguePage />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/conditionals"
              element={(
                <ProtectedRoute allowGuest>
                  <ConditionalCataloguePage />
                </ProtectedRoute>
              )}
            />
            <Route path="/queue" element={<Navigate to="/home" replace />} />
            <Route
              path="/custom-lobby"
              element={(
                <ProtectedRoute>
                  <ActiveMatchProtectedRoute>
                    <CustomLobbyPage />
                  </ActiveMatchProtectedRoute>
                </ProtectedRoute>
              )}
            />
            <Route
              path="/tutorial"
              element={(
                <ProtectedRoute allowGuest>
                  <TutorialPage />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/puzzles"
              element={(
                <ProtectedRoute allowGuest>
                  <PuzzleListPage />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/puzzles/:puzzleNumber"
              element={(
                <ProtectedRoute allowGuest>
                  <PuzzlePlayPage />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/admin/puzzles/new"
              element={(
                <ProtectedRoute>
                  <AdminRoute>
                    <PuzzleBuilderPage />
                  </AdminRoute>
                </ProtectedRoute>
              )}
            />
            <Route
              path="/admin/puzzles/:puzzleNumber/edit"
              element={(
                <ProtectedRoute>
                  <AdminRoute>
                    <PuzzleBuilderPage />
                  </AdminRoute>
                </ProtectedRoute>
              )}
            />
            <Route
              path="/admin/chat-reports"
              element={(
                <ProtectedRoute>
                  <AdminRoute>
                    <ChatReportsPage />
                  </AdminRoute>
                </ProtectedRoute>
              )}
            />
            <Route
              path="/match"
              element={(
                <ProtectedRoute allowGuest>
                  <MatchProtectedRoute>
                    <GamePage />
                  </MatchProtectedRoute>
                </ProtectedRoute>
              )}
            />
            <Route
              path="/profile"
              element={(
                <ProtectedRoute allowGuest>
                  <ProfilePage />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/profile/search"
              element={(
                <ProtectedRoute allowGuest>
                  <ProfileSearchPage />
                </ProtectedRoute>
              )}
            />
            <Route
              path="/profile/:username"
              element={(
                <ProtectedRoute allowGuest>
                  <ProfilePage />
                </ProtectedRoute>
              )}
            />
            <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
              </RouteErrorBoundary>
            </ArenaPresentationAssetsProvider>
          </MatchmakingProvider>
        </NotificationsProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App

import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ShiverProvider } from './utils/shiver.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { AppProvider } from './context/AppContext.jsx';
import { WobbleDefs } from './components/WobbleDefs/WobbleDefs.jsx';
import { CursorRing } from './components/CursorRing/CursorRing.jsx';
import { NavStrip } from './components/NavStrip/NavStrip.jsx';
import { LandingPage } from './pages/LandingPage/LandingPage.jsx';
import { AuthPage } from './pages/AuthPage/AuthPage.jsx';
import { OnboardingPage } from './pages/OnboardingPage/OnboardingPage.jsx';
import { ModePickerPage } from './pages/ModePickerPage/ModePickerPage.jsx';
import { PreferencesPage } from './pages/PreferencesPage/PreferencesPage.jsx';
import { BlindModePage } from './pages/BlindModePage/BlindModePage.jsx';
import { ClassicModePage } from './pages/ClassicModePage/ClassicModePage.jsx';
import { ChatsPage } from './pages/ChatsPage/ChatsPage.jsx';
import { ChatRoomPage } from './pages/ChatRoomPage/ChatRoomPage.jsx';
import { RoulettePage } from './pages/RoulettePage/RoulettePage.jsx';
import { HubPage } from './pages/HubPage/HubPage.jsx';
import { ProfilePage } from './pages/ProfilePage/ProfilePage.jsx';
import { PersonProfilePage } from './pages/PersonProfilePage/PersonProfilePage.jsx';
import { SafetyPage } from './pages/SafetyPage/SafetyPage.jsx';
import { StatesPage } from './pages/StatesPage/StatesPage.jsx';
import { KitchenSinkPage } from './pages/KitchenSinkPage/KitchenSinkPage.jsx';

function AppShell() {
  const { pathname } = useLocation();
  const hideNav = pathname === '/onboarding' || pathname === '/auth';

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/modes" element={<ModePickerPage />} />
        <Route path="/preferences" element={<PreferencesPage />} />
        <Route path="/blind" element={<BlindModePage />} />
        <Route path="/classic" element={<ClassicModePage />} />
        <Route path="/roulette" element={<RoulettePage />} />
        <Route path="/hub" element={<HubPage />} />
        <Route path="/chats" element={<ChatsPage />} />
        <Route path="/chats/:threadId" element={<ChatRoomPage />} />
        <Route path="/person/:userId" element={<PersonProfilePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/safety" element={<SafetyPage />} />
        <Route path="/states" element={<StatesPage />} />
        <Route path="/kitchen-sink" element={<KitchenSinkPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!hideNav ? <NavStrip /> : null}
    </>
  );
}

export function App() {
  return (
    <ShiverProvider>
      <AuthProvider>
        <AppProvider>
          <WobbleDefs />
          <CursorRing />
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </AppProvider>
      </AuthProvider>
    </ShiverProvider>
  );
}

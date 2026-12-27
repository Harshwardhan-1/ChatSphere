import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState } from 'react';
import { socket } from './utils/socket';
import axiosInstance from './services/axiosInstance';
import { Stories } from './components/Stories/stories';
import { GroupChat } from './pages/Chat/groupChatPage';
import { ChannelChat } from './pages/Chat/channelChat';
import { NearByChat } from './pages/Chat/NearByChat';
import { Docs } from './pages/Chat/Docs';
import { ChatWithAi } from './components/ChatWithAi/ChatWithAi';
import { ShowAllUser } from './hooks/usechat.hooks';
import { CallProvider } from './components/CallProvider/CallProvider';
import { GroupCallProvider } from './hooks/use.group.call.hook';
import NotFound from './pages/NotFound/NotFound';
import "./App.css";

const RegisterPage = lazy(() => import("./pages/Auth/signup"));
const Login = lazy(() => import("./pages/Auth/login"));
// const HomePage = lazy(() => import("./pages/HomePage/HomePage"));
import ChatLayout from './pages/chatLayout/chatLayout';

const LoadingScreen = () => {
  const [isSlow, setIsSlow] = useState(false);

  // 5 sec se zyada loading ho to message dikhao
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="ap-loading-container">
      <div className="ap-loading-logo">
        <svg width="72" height="72" viewBox="0 0 22 22" fill="none">
          <rect className="logo-square sq-1" x="2" y="2" width="8" height="8" rx="5" style={{ fill: "#128C7E" }} />
          <rect className="logo-square sq-2" x="12" y="2" width="8" height="8" rx="2" style={{ fill: "#25D366" }} />
          <rect className="logo-square sq-3" x="2" y="12" width="8" height="8" rx="2" style={{ fill: "#25D366" }} />
          <rect className="logo-square sq-4" x="12" y="12" width="8" height="8" rx="5" style={{ fill: "#128C7E" }} />
        </svg>
      </div>
      <p className="ap-loading-text">Loading...</p>
      {isSlow && (
        <p style={{ maxWidth: 320, padding: "0 16px", textAlign: "center", opacity: 0.7, fontSize: 14 }}>
          This is taking a little longer than usual. The server may be waking up — please wait a moment.
        </p>
      )}
    </div>
  );
};

// Logged-in user ko home/login/signup se seedha chat pe bhejta hai
const PublicRoute = () => {
  const [status, setStatus] = useState<'checking' | 'loggedIn' | 'guest'>(
    () => (localStorage.getItem("accessToken") ? 'checking' : 'guest')
  );

  useEffect(() => {
    if (!localStorage.getItem("accessToken")) return;
    axiosInstance
      .get("/auth/me")
      .then(() => setStatus('loggedIn'))
      .catch(() => setStatus('guest'));
  }, []);

  if (status === 'checking') return <LoadingScreen />;
  if (status === 'loggedIn') return <Navigate to="/chat" replace />;
  return <Outlet />;
};

const CallLayout = () => {
  const { userData } = ShowAllUser();
  const userId = userData?.loginUserId;

  useEffect(() => {
    if (!userId) return;
    const announce = () => {
      socket.emit("join", userId);
      socket.emit("user_online", { userId });
    };
    announce();
    socket.on("connect", announce);
    return () => {
      socket.off("connect", announce);
    };
  }, [userId]);

  if (!userId) return <Outlet />;

  return (
    <CallProvider userId={userId}>
      <GroupCallProvider userId={userId}>
        <Outlet />
      </GroupCallProvider>
    </CallProvider>
  );
};

function App() {
  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }
    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path='/signup' element={<RegisterPage />} />
            <Route path='/' element={<Login />} />
            {/* <Route path='/' element={<HomePage />} /> */}
          </Route>
          <Route element={<CallLayout />}>
            <Route path='/chat' element={<ChatLayout />} />
            <Route path='/story' element={<Stories />} />
            <Route path='/group' element={<GroupChat />} />
            <Route path='/channel' element={<ChannelChat />} />
            <Route path='/NearByChats' element={<NearByChat />} />
            <Route path='/docs' element={<Docs />} />
            <Route path='/AiChat' element={<ChatWithAi />} />
            <Route path='*' element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
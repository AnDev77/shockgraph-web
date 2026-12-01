import { createBrowserRouter } from "react-router";
import { AppLayout } from "./AppLayout";
import { HomePage } from "../pages/HomePage";
import { AssetPage } from "../pages/AssetPage";
import { SignupPage } from "../pages/SignupPage";
import { LoginPage } from "../pages/LoginPage";
import { RoomPage } from "../pages/RoomPage";
import { EvidencePage } from "../pages/EvidencePage";
import { WatchlistPage } from "../pages/WatchlistPage";
import { ChatPage } from "../pages/ChatPage";

export const router = createBrowserRouter([{
  element: <AppLayout />,
  children: [
    { path: "/signup", element: <SignupPage /> },
    { path: "/login", element: <LoginPage /> },
    { path: "/", element: <HomePage /> },
    { path: "/watchlist", element: <WatchlistPage /> },
    { path: "/chat", element: <ChatPage /> },
    { path: "/assets/:symbol", element: <AssetPage /> },
    { path: "/assets/:symbol/evidence", element: <EvidencePage /> },
    { path: "/rooms/:symbol", element: <RoomPage /> },
    { path: "*", element: <HomePage /> },
  ],
}]);

import { createBrowserRouter, Navigate } from "react-router";
import { AppLayout } from "./AppLayout";
import { HomePage } from "../pages/HomePage";
import { AssetPage } from "../pages/AssetPage";
import { SignupPage } from "../pages/SignupPage";
import { LoginPage } from "../pages/LoginPage";
import { RoomPage } from "../pages/RoomPage";
import { EvidencePage } from "../pages/EvidencePage";
import { WatchlistPage } from "../pages/WatchlistPage";
import { InsightsPage } from "../pages/InsightsPage";
import { SavedInsightsPage } from "../pages/SavedInsightsPage";
import { PublishedInsightPage } from "../pages/PublishedInsightPage";
import { DailyPublicationPage } from "../pages/DailyPublicationPage";
import { SavedDailyPage } from "../features/daily/SavedDaily";

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/signup", element: <SignupPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/", element: <HomePage /> },
      { path: "/insights", element: <InsightsPage /> },
      ...(import.meta.env.DEV
        ? [
            {
              path: "/dev/insights/:symbol",
              lazy: async () => ({
                Component: (await import("../pages/InsightReviewPage"))
                  .InsightReviewPage,
              }),
            },
          ]
        : []),
      { path: "/saved", element: <SavedInsightsPage /> },
      { path: "/saved/daily/:id", element: <SavedDailyPage /> },
      { path: "/saved/:id", element: <SavedInsightsPage /> },
      { path: "/watchlist", element: <WatchlistPage /> },
      { path: "/chat", element: <Navigate to="/rooms/QQQ" replace /> },
      { path: "/assets/:symbol", element: <AssetPage /> },
      {
        path: "/assets/:symbol/daily/:publicationId",
        element: <DailyPublicationPage />,
      },
      {
        path: "/assets/:symbol/insights/:publicationId",
        element: <PublishedInsightPage />,
      },
      { path: "/assets/:symbol/evidence", element: <EvidencePage /> },
      { path: "/rooms/:symbol", element: <RoomPage /> },
      { path: "*", element: <HomePage /> },
    ],
  },
]);

import { createBrowserRouter } from "react-router";
import { LivingLayout } from "./components/LivingLayout";
import { Home } from "./pages/Home";
import { ExploreSound } from "./pages/ExploreSound";
import { ExploreFood } from "./pages/ExploreFood";
import { FusionLab } from "./pages/FusionLab";
import { FusionGallery } from "./pages/FusionGallery";
import { CulturalAtlas } from "./pages/CulturalAtlas";
import { Journal } from "./pages/Journal";
import { ExplorersDeck } from "./pages/ExplorersDeck";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LivingLayout,
    children: [
      { index: true, Component: Home },
      { path: "exploresound", Component: ExploreSound },
      { path: "explorefood", Component: ExploreFood },
      { path: "fusion", Component: FusionLab },
      { path: "gallery", Component: FusionGallery },
      { path: "atlas", Component: CulturalAtlas },
      { path: "journal", Component: Journal },
      { path: "explorers-deck", Component: ExplorersDeck },
      { path: "*", Component: Home },
    ],
  },
]);
import { useState } from "react";

import Glow from "./ui/Glow";
import WelcomeMessage from "./WelcomeMessage";
import Header from "./Header";
import ImagePresets from "./ImagePresets";
import SearchBar from "./SearchBar";
import SettingsPanel from "./SettingsPanel";

const Layout = () => {
  const [route, setRoute] = useState("create");

  return (
    <div className="text-white">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Header setRoute={setRoute} route={route} />
        <Glow />
        <main className="relative z-10">
          <WelcomeMessage route={route} />
          {route === "create" && <SearchBar />}
          {route === "create" && <SettingsPanel />}
          <ImagePresets route={route} />
        </main>
      </div>
    </div>
  );
};

export default Layout;

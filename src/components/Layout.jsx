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
    <>
      <Header setRoute={setRoute} route={route} />
      <Glow />
      <main className="relative z-10">
        <WelcomeMessage route={route} />
        {route === "create" && <SearchBar />}
        {route === "create" && <SettingsPanel />}
        <ImagePresets route={route} />
      </main>
    </>
  );
};

export default Layout;

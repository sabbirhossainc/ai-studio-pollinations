import { useEffect } from "react";
import { useUrlRoute } from "../hooks";

import Glow from "./ui/Glow";
import WelcomeMessage from "./WelcomeMessage";
import Header from "./Header";
import ImagePresets from "./ImagePresets";
import SearchBar from "./SearchBar";
import SettingsPanel from "./SettingsPanel";
import AudioSettingsPanel from "./AudioSettingsPanel";
import TextSettingsPanel from "./TextSettingsPanel";

// Create routes and the kind of result each one makes; "download" is the Downloaded page.
const CREATE_KINDS = { create: "image", audio: "audio", text: "text" };
const PANELS = {
  image: SettingsPanel,
  audio: AudioSettingsPanel,
  text: TextSettingsPanel,
};
// Browser tab title per page; index.html's <title> is the first-paint fallback.
const PAGE_TITLES = {
  create: "Create Image",
  audio: "Create Audio",
  text: "Create Text",
  download: "Downloaded",
};

const Layout = () => {
  // The page comes from the URL (?page=…), so it survives a reload.
  const [route, setRoute] = useUrlRoute();
  const kind = CREATE_KINDS[route];
  const Panel = PANELS[kind];

  useEffect(() => {
    document.title = `${PAGE_TITLES[route]} · AI Studio`;
  }, [route]);

  return (
    <>
      <Header setRoute={setRoute} route={route} />
      <Glow />
      <main className={`relative z-10 flex flex-1 flex-col ${kind ? "" : "pb-8"}`}>
        <WelcomeMessage route={route} />
        <ImagePresets route={route} kind={kind} />
        {/* Chat-style: settings and the prompt bar start from the bottom of the window,
            and the prompt bar stays docked there while the results scroll. */}
        {kind && (
          <div className="mt-auto pt-6">
            <Panel />
            {/* The panel's mb-4 is the only gap above the bar, and pb-4 matches it below. */}
            <div className="sticky bottom-0 z-20 -mx-4 px-4 pb-4">
              <SearchBar kind={kind} key={kind} />
            </div>
          </div>
        )}
      </main>
    </>
  );
};

export default Layout;

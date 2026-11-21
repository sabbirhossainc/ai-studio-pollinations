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

const Layout = () => {
  // The page comes from the URL (?page=…), so it survives a reload.
  const [route, setRoute] = useUrlRoute();
  const kind = CREATE_KINDS[route];
  const Panel = PANELS[kind];

  return (
    <>
      <Header setRoute={setRoute} route={route} />
      <Glow />
      <main className="relative z-10">
        <WelcomeMessage route={route} />
        {kind && <SearchBar kind={kind} key={kind} />}
        {kind && <Panel />}
        <ImagePresets route={route} kind={kind} />
      </main>
    </>
  );
};

export default Layout;

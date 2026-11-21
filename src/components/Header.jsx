// import Logo from "../assets/logo.svg";

// Header buttons, in order: the three create pages, then Downloaded.
const PAGES = [
  { route: "create", label: "Create Image" },
  { route: "audio", label: "Create Audio" },
  { route: "text", label: "Create Text" },
  { route: "download", label: "Downloaded" },
];

const Header = ({ setRoute, route }) => {
  return (
    <div className="flex items-center mb-12 justify-between">
      <div className="flex items-center underline decoration-2 decoration-zinc-200 underline-offset-2 text-lg font-medium text-zinc-200">
        {/* <img src={Logo} className="h-10" /> */}
        AI Studio
      </div>
      <ul className="ml-4 text-sm text-zinc-400 flex gap-8">
        {PAGES.map((page) => (
          <button
            key={page.route}
            onClick={() => setRoute(page.route)}
            className={`hover:text-zinc-200 ${
              route === page.route && "font-medium text-zinc-200"
            } cursor-pointer transition-all`}
          >
            {page.label}
          </button>
        ))}
      </ul>
    </div>
  );
};
export default Header;

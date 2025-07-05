// import Logo from "../assets/logo.svg";

const Header = ({ setRoute, route }) => {
  return (
    <div className="flex items-center mb-12 justify-between">
      <div className="flex items-center">
        {/* <img src={Logo} className="h-10" /> */}
        AI Studio
      </div>
      <ul className="ml-4 text-sm text-zinc-400 flex gap-8">
        <button
          onClick={() => setRoute("create")}
          className={`hover:text-zinc-200 ${
            route === "create" && "font-medium text-zinc-200"
          } cursor-pointer transition-all`}
        >
          Create Image
        </button>
        <button
          onClick={() => setRoute("download")}
          className={`hover:text-zinc-200 ${
            route === "download" && "font-medium text-zinc-200"
          } cursor-pointer transition-all`}
        >
          Downloaded
        </button>
      </ul>
    </div>
  );
};
export default Header;

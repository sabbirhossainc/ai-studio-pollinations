import Layout from "./components/Layout";
import { PollinationsProvider } from "./Providers";
import { Bounce, ToastContainer } from "react-toastify";

function App() {
  return (
    <PollinationsProvider>
      <div className="text-white">
        <div className="container mx-auto px-4 pt-8 max-w-6xl flex min-h-dvh flex-col">
          <Layout />
        </div>
      </div>
      <ToastContainer
        theme="dark"
        position="bottom-right"
        autoClose={5000}
        hideProgressBar
        newestOnTop
        closeOnClick
        pauseOnHover
        transition={Bounce}
      />
    </PollinationsProvider>
  );
}

export default App;

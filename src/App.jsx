import Layout from "./components/Layout";
import { PollinationsProvider } from "./Providers";
import { Bounce, ToastContainer } from "react-toastify";

function App() {
  return (
    <PollinationsProvider>
      <Layout />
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

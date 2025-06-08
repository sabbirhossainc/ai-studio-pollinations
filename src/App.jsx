import Layout from "./components/Layout";
import { PollinationsProvider } from "./Providers";
import { Bounce, ToastContainer } from "react-toastify";

function App() {
  return (
    <PollinationsProvider>
      <Layout />
      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={true}
        newestOnTop={false}
        closeOnClick={true}
        pauseOnHover
        theme="dark"
        transition={Bounce}
      />
    </PollinationsProvider>
  );
}

export default App;

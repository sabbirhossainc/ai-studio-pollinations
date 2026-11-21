const WelcomeMessage = ({ route }) => {
  return (
    <h2 className="text-4xl font-bold mb-8">
      {route !== "download" ? "Let's create a masterpiece, Alvian!" : "Downloaded"}{" "}
      <span className="text-2xl">👋</span>
    </h2>
  );
};

export default WelcomeMessage;

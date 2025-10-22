import { createRoot } from "react-dom/client";
import "./index.css";
import BoardGame from "./components/Game";

createRoot(document.getElementById("root")!).render(
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh",
      width: "100vw",
      backgroundColor: "#000000",
      paddingTop: "20px",
    }}
  >
    <BoardGame />
  </div>
);

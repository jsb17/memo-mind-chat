// frontend/src/main.jsx: React를 시작시키는 entry 파일 (main → App → 하위 components)

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
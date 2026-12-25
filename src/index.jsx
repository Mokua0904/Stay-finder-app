import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { StaysProvider } from "./StaysContext";

const container = document.getElementById("root");
const root = ReactDOM.createRoot(container);

root.render(
  <React.StrictMode>
    <StaysProvider>
      <App />
    </StaysProvider>
  </React.StrictMode>
);
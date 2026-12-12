import { createRoot } from "react-dom/client";
import { Review } from "./Review";
import "@/styles/tokens.css";
import "@/styles/global.css";
import "./review.css";

const theme = document.createElement("link");
theme.rel = "stylesheet";
theme.href = "./kit/theme.css";
document.head.append(theme);
const icon = document.createElement("link");
icon.rel = "icon";
icon.href = "./kit/seahorse.png";
document.head.append(icon);
createRoot(document.getElementById("root")!).render(<Review />);

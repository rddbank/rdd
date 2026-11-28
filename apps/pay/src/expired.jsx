import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import ExpiredStage from "./paper/ExpiredStage.jsx";

// DEV-only wiring: the agentation chunk is never emitted into production
// bundles.
const AgentFeedback = import.meta.env.DEV
	? lazy(() => import("./components/AgentFeedback.jsx"))
	: () => null;


createRoot(document.getElementById("root")).render(
	<StrictMode>
		<ExpiredStage />
		<Suspense fallback={null}>
			<AgentFeedback />
		</Suspense>
	</StrictMode>,
);

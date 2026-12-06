import "../styles/AskAIFab.css";
import { Link } from "react-router-dom";

/**
 * Floating entry point to /assistant, rendered by the FAQs view only: 48 collapsed
 * entries is where visitors lose the thread, and the assistant already indexes the
 * FAQs, the About page and the curated notes.
 */
const AskAIFab = () => (
  <Link to="/assistant" className="ask-ai-fab">
    Ask AI
  </Link>
);

export default AskAIFab;

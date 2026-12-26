import { useNavigate } from "react-router-dom";
import "./NotFound.css";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="nf">
      <div className="nf-card">
        <h1>404</h1>
        <p>Oops! The page you are looking for doesn't exist.</p>
        <button className="nf-btn" onClick={() => navigate("/chat", { replace: true })}>
          Back to chats
        </button>
      </div>
    </main>
  );
}
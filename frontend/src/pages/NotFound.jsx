import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import EmptyState from "../components/common/EmptyState.jsx";

export default function NotFound() {
  return (
    <div className="card">
      <EmptyState icon={Compass} title="Page not found" description="The page you're looking for doesn't exist.">
        <Link to="/" className="btn btn-primary">Go to overview</Link>
      </EmptyState>
    </div>
  );
}

import { Link } from "react-router-dom";

function EmailIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}

export default function SocialAuthButtons() {
  return (
    <div className="social-auth">
      <Link to="/continue-with-email" className="social-auth-button">
        <EmailIcon />
        <span>Continue with Email</span>
      </Link>
    </div>
  );
}

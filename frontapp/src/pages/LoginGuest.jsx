// src/pages/LoginGuest.jsx
import LoginRole from "./LoginRole";
import { ROLES } from "../auth/permissions";
export default function LoginGuest() {
  return <LoginRole fixedRole={ROLES.GUEST} />;
}

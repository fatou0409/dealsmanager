// src/pages/LoginBD.jsx
import LoginRole from "./LoginRole";
import { ROLES } from "../auth/permissions";
export default function LoginBD() {
  return <LoginRole fixedRole={ROLES.BD} />;
}

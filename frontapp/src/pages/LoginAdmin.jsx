// src/pages/LoginAdmin.jsx
import LoginRole from "./LoginRole";
import { ROLES } from "../auth/permissions";
export default function LoginAdmin() {
  return <LoginRole fixedRole={ROLES.ADMIN} />;
}

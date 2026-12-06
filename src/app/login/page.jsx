// File: src/app/login/page.jsx
// Description: Route page rendering LoginForm inside AuthTemplate.

import LoginForm from "@/components/shared/LoginForm";
import AuthTemplate from '@/templates/AuthTemplate';


// Page: LoginPage
export default function LoginPage() {
  return (
    <AuthTemplate>
      <LoginForm />
    </AuthTemplate>
  );
}
// File: src/app/forgot-password/page.jsx
// Description: Route page rendering ForgotPasswordForm inside AuthTemplate.

import ForgotPasswordForm from "@/components/shared/ForgotPasswordForm";
import AuthTemplate from '@/templates/AuthTemplate';


// Page: ForgotPasswordPage
export default function ForgotPasswordPage() {
  return (
    <AuthTemplate>
      <ForgotPasswordForm />
    </AuthTemplate>
  );
}
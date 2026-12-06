// File: src/app/signup/page.jsx
// Description: Route page rendering SignupForm inside AuthTemplate with wide card sizing.

import SignupForm from '@/components/reusable/shared/SignupForm';
import AuthTemplate from '@/templates/AuthTemplate';


export default function SignupPage() {
  return (
    <AuthTemplate cardSize="lg">
      <SignupForm />
    </AuthTemplate>
  );
}
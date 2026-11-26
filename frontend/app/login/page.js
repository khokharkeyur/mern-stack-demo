import { UserForm } from "../../components/user-form";

export const metadata = { title: "Log in" };

export default function LoginPage() {
  return <UserForm mode="login" />;
}

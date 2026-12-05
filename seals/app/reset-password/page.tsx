import { canResetPassword } from "@/services/auth/passwordRecovery.server";
import PasswordRecoveryView from "@/app/components/PasswordRecoveryView";

export default async function ResetPasswordPage() {
    const canReset = await canResetPassword();
    return <PasswordRecoveryView mode="reset" canReset={canReset} />;
}

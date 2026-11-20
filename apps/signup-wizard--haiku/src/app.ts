import "./styles.css"
import { Accounts } from "./server/Accounts.ts"
import { checkingUsername, registeringAccount, SignupStore } from "./SignupStore.ts"
import { WizardPanel } from "./Signup.ts"

export const Root = SignupStore.with(WizardPanel, [checkingUsername, registeringAccount])

export const layer = Accounts.layer

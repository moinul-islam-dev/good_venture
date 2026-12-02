/**
 * v0 by Vercel.
 * @see https://v0.app/t/I5aIqrsDw2a
 * Documentation: https://v0.app/docs#integrating-generated-code-into-your-nextjs-app
 */
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function ResetPassword() {
  return (
    <div className="mx-auto max-w-md space-y-6">

      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold">Reset Password</h1>
        
        <p className="text-gray-500 dark:text-gray-400">
          Enter your new password below.
        </p>
      </div>

      <form className="space-y-4">

        <div className="space-y-2">

          <Label htmlFor="password">New Password</Label>

          <Input 
            id="new-password" 
            name="newPassword"
            type="password" 
            autoComplete="new-password"
            minLength={8}
            placeholder="Enter your new  password. " 
            required 
          />

        </div>


        <div className="space-y-2">

          <Label htmlFor="password">Confirm Password</Label>

          <Input 
            id="confirm-password"  
            name="confirmPassword"
            type="password" 
            placeholder="Confirm your new  password. "
            autoComplete="new-password"
            minLength={8} 
            required 
          />

        </div>

        <Button type="submit" className="w-full">
          Reset Password
        </Button>

      </form>
    </div>
  )
}
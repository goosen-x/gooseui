"use client"

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/registry/gooseui/ui/otp-input"

export default function CardPreview() {
  return (
    <div className="flex size-full min-w-0 flex-col items-center justify-center gap-2">
      <InputOTP
        maxLength={4}
        defaultValue="48"
        aria-label="Verification code"
        containerClassName="w-full max-w-32"
        tabIndex={-1}
      >
        <InputOTPGroup className="w-full">
          {Array.from({ length: 4 }, (_, index) => (
            <InputOTPSlot
              key={index}
              index={index}
              className="h-8! min-w-0 flex-1 text-sm!"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <p className="text-center text-xs text-muted-foreground">
        Enter verification code
      </p>
    </div>
  )
}

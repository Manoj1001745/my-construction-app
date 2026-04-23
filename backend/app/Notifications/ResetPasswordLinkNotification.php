<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;

class ResetPasswordLinkNotification extends ResetPassword
{
    /**
     * Get the reset URL for the given token.
     */
    protected function resetUrl($notifiable): string
    {
        $frontendUrl = rtrim((string) config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')), '/');

        return $frontendUrl.'/reset-password?token='.$this->token.'&email='.urlencode((string) $notifiable->getEmailForPasswordReset());
    }
}

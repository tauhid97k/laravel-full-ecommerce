<?php

use Illuminate\Support\Facades\Broadcast;

/*
|--------------------------------------------------------------------------
| Broadcast Channels
|--------------------------------------------------------------------------
|
| All channels require authentication via Laravel's /broadcasting/auth endpoint.
| The $user parameter is the authenticated user from the session - users
| CANNOT specify their own ID via query parameters.
|
*/

/**
 * Private user channel - users can only listen to their own notifications.
 */
Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

/**
 * Admin notifications channel - only ADMIN or SUPER roles can join.
 */
Broadcast::channel('admin.notifications', function ($user) {
    return $user->hasRole(['ADMIN', 'SUPER']);
});

/**
 * Order updates channel - only the order owner or admins can listen.
 */
Broadcast::channel('orders.{orderId}', function ($user, $orderId) {
    $order = \App\Models\Order::find($orderId);
    if (!$order) {
        return false;
    }
    return $user->id === $order->user_id || $user->hasRole(['ADMIN', 'SUPER']);
});

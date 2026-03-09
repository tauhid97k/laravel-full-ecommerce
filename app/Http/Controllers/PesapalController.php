<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Transaction;
use App\Models\User;
use App\Notifications\NewOrderPlaced;
use App\Notifications\OrderConfirmation;
use App\Services\PesapalService;
use App\Enums\PaymentStatus;
use App\Enums\TransactionStatus;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PesapalController extends Controller
{
    protected PesapalService $pesapalService;

    public function __construct(PesapalService $pesapalService)
    {
        $this->pesapalService = $pesapalService;
    }

    /**
     * Handle Pesapal callback (user redirect after payment)
     */
    public function callback(Request $request)
    {
        $orderTrackingId = $request->query('OrderTrackingId');
        $orderMerchantReference = $request->query('OrderMerchantReference');

        if (!$orderTrackingId || !$orderMerchantReference) {
            return redirect()->route('orders.index')
                ->with('error', 'Invalid payment callback.');
        }

        // Get transaction status from Pesapal
        $status = $this->pesapalService->getTransactionStatus($orderTrackingId);

        if (!$status) {
            return redirect()->route('orders.index')
                ->with('error', 'Unable to verify payment status. Please contact support.');
        }

        // Find the order
        $order = Order::where('order_number', $orderMerchantReference)->first();

        if (!$order) {
            Log::error('Pesapal: Order not found', [
                'order_number' => $orderMerchantReference,
            ]);
            return redirect()->route('orders.index')
                ->with('error', 'Order not found.');
        }

        // Find the transaction
        $transaction = Transaction::where('transactionable_type', Order::class)
            ->where('transactionable_id', $order->id)
            ->where('status', TransactionStatus::PENDING)
            ->first();

        if (!$transaction) {
            Log::error('Pesapal: Transaction not found', [
                'order_id' => $order->id,
            ]);
            return redirect()->route('user.orders.show', $order)
                ->with('error', 'Transaction not found.');
        }

        // Update transaction and order based on status
        $paymentStatus = $status['payment_status_description'] ?? '';
        $paymentMethod = $status['payment_method'] ?? '';

        DB::beginTransaction();
        try {
            if (strtoupper($paymentStatus) === 'COMPLETED') {
                // Payment successful
                $transaction->update([
                    'status' => TransactionStatus::PAID,
                    'paid_at' => now(),
                    'gateway_transaction_id' => $orderTrackingId,
                    'gateway_response' => $status,
                ]);

                $order->update([
                    'payment_status' => PaymentStatus::PAID,
                    'payment_method' => 'pesapal',
                    'payment_note' => "Paid via Pesapal ({$paymentMethod})",
                ]);

                DB::commit();

                // Send notifications after successful payment
                $order->load('items');
                if ($order->user) {
                    $order->user->notify(new OrderConfirmation($order));
                }

                // Notify admins about new order
                $admins = User::role(['ADMIN', 'SUPER'])->get();
                foreach ($admins as $admin) {
                    $admin->notify(new NewOrderPlaced($order));
                }

                return redirect()->route('user.orders.show', $order)
                    ->with('success', 'Payment completed successfully!');
            } else {
                // Payment failed or pending
                $transaction->update([
                    'gateway_transaction_id' => $orderTrackingId,
                    'gateway_response' => $status,
                ]);

                DB::commit();

                return redirect()->route('user.orders.show', $order)
                    ->with('warning', 'Payment is pending. We will notify you once it is confirmed.');
            }
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Pesapal: Error processing callback', [
                'error' => $e->getMessage(),
                'order_id' => $order->id,
            ]);

            return redirect()->route('user.orders.show', $order)
                ->with('error', 'Error processing payment. Please contact support.');
        }
    }

    /**
     * Handle Pesapal IPN (Instant Payment Notification)
     */
    public function ipn(Request $request)
    {
        $orderTrackingId = $request->input('OrderTrackingId');
        $orderMerchantReference = $request->input('OrderMerchantReference');

        if (!$orderTrackingId || !$orderMerchantReference) {
            Log::error('Pesapal IPN: Missing parameters', [
                'request' => $request->all(),
            ]);
            return response()->json(['status' => 'error', 'message' => 'Missing parameters'], 400);
        }

        // Get transaction status from Pesapal
        $status = $this->pesapalService->getTransactionStatus($orderTrackingId);

        if (!$status) {
            Log::error('Pesapal IPN: Failed to get transaction status', [
                'order_tracking_id' => $orderTrackingId,
            ]);
            return response()->json(['status' => 'error', 'message' => 'Failed to verify transaction'], 400);
        }

        // Find the order
        $order = Order::where('order_number', $orderMerchantReference)->first();

        if (!$order) {
            Log::error('Pesapal IPN: Order not found', [
                'order_number' => $orderMerchantReference,
            ]);
            return response()->json(['status' => 'error', 'message' => 'Order not found'], 404);
        }

        // Find the transaction
        $transaction = Transaction::where('transactionable_type', Order::class)
            ->where('transactionable_id', $order->id)
            ->first();

        if (!$transaction) {
            Log::error('Pesapal IPN: Transaction not found', [
                'order_id' => $order->id,
            ]);
            return response()->json(['status' => 'error', 'message' => 'Transaction not found'], 404);
        }

        // Only process if transaction is still pending
        if ($transaction->status !== TransactionStatus::PENDING) {
            return response()->json(['status' => 'ok', 'message' => 'Transaction already processed']);
        }

        // Update transaction and order based on status
        $paymentStatus = $status['payment_status_description'] ?? '';

        DB::beginTransaction();
        try {
            if (strtoupper($paymentStatus) === 'COMPLETED') {
                // Payment successful
                $paymentMethod = $status['payment_method'] ?? 'Pesapal';

                $transaction->update([
                    'status' => TransactionStatus::PAID,
                    'paid_at' => now(),
                    'gateway_transaction_id' => $orderTrackingId,
                    'gateway_response' => $status,
                ]);

                $order->update([
                    'payment_status' => PaymentStatus::PAID,
                    'payment_method' => 'pesapal',
                    'payment_note' => "Paid via Pesapal ({$paymentMethod})",
                ]);

                DB::commit();

                // Send notifications after successful payment
                $order->load('items');
                if ($order->user) {
                    $order->user->notify(new OrderConfirmation($order));
                }

                // Notify admins about new order
                $admins = User::role(['ADMIN', 'SUPER'])->get();
                foreach ($admins as $admin) {
                    $admin->notify(new NewOrderPlaced($order));
                }

                Log::info('Pesapal IPN: Payment completed', [
                    'order_id' => $order->id,
                    'transaction_id' => $transaction->id,
                    'order_tracking_id' => $orderTrackingId,
                ]);

                return response()->json(['status' => 'ok', 'message' => 'Payment processed successfully']);
            } else {
                // Payment failed
                $transaction->update([
                    'status' => TransactionStatus::FAILED,
                    'failed_at' => now(),
                    'failure_reason' => $paymentStatus,
                    'gateway_transaction_id' => $orderTrackingId,
                    'gateway_response' => $status,
                ]);

                DB::commit();

                Log::info('Pesapal IPN: Payment failed', [
                    'order_id' => $order->id,
                    'transaction_id' => $transaction->id,
                    'status' => $paymentStatus,
                ]);

                return response()->json(['status' => 'ok', 'message' => 'Payment status updated']);
            }
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Pesapal IPN: Error processing payment', [
                'error' => $e->getMessage(),
                'order_id' => $order->id,
            ]);

            return response()->json(['status' => 'error', 'message' => 'Error processing payment'], 500);
        }
    }
}


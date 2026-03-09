<?php

namespace App\Http\Controllers;

use App\Events\PaymentCompleted;
use App\Models\Order;
use App\Models\Transaction;
use App\Models\User;
use App\Notifications\NewOrderPlaced;
use App\Notifications\OrderConfirmation;
use App\Services\MpesaService;
use App\Enums\PaymentStatus;
use App\Enums\TransactionStatus;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class MpesaController extends Controller
{
    protected MpesaService $mpesaService;

    public function __construct(MpesaService $mpesaService)
    {
        $this->mpesaService = $mpesaService;
    }

    /**
     * Handle M-Pesa STK Push callback from Safaricom
     *
     * This endpoint is called by Safaricom when customer completes/cancels payment on phone
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function stkCallback(Request $request): JsonResponse
    {
        Log::info('M-Pesa callback received', [
            'headers' => $request->headers->all(),
            'body' => $request->all(),
        ]);

        try {
            // Process the callback
            $result = $this->mpesaService->processCallback($request->all());

            if (!$result['checkout_request_id']) {
                Log::error('M-Pesa callback missing checkout_request_id');
                return response()->json(['ResultCode' => 1, 'ResultDesc' => 'Invalid callback']);
            }

            // Find the transaction by checkout_request_id
            $transaction = Transaction::where('gateway_transaction_id', $result['checkout_request_id'])
                ->where('status', TransactionStatus::PENDING)
                ->first();

            if (!$transaction) {
                Log::error('M-Pesa callback: Transaction not found', [
                    'checkout_request_id' => $result['checkout_request_id'],
                ]);
                return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
            }

            // Find the order
            $order = Order::find($transaction->transactionable_id);

            if (!$order) {
                Log::error('M-Pesa callback: Order not found', [
                    'order_id' => $transaction->transactionable_id,
                ]);
                return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
            }

            DB::beginTransaction();

            try {
                if ($result['success']) {
                    // Payment successful
                    $transaction->update([
                        'status' => TransactionStatus::PAID,
                        'paid_at' => now(),
                        'gateway_response' => $result['raw_callback'],
                        'note' => "M-Pesa Receipt: {$result['receipt_number']}",
                    ]);

                    $order->update([
                        'payment_status' => PaymentStatus::PAID,
                        'payment_method' => 'mpesa',
                        'payment_note' => "Paid via M-Pesa Direct (Receipt: {$result['receipt_number']})",
                        'status' => \App\Enums\OrderStatus::CONFIRMED,
                    ]);

                    DB::commit();

                    Log::info('M-Pesa payment completed successfully', [
                        'order_id' => $order->id,
                        'transaction_id' => $transaction->id,
                        'receipt' => $result['receipt_number'],
                    ]);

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

                    // Broadcast payment completion event via Echo
                    broadcast(new PaymentCompleted(
                        $order->user_id,
                        $order->id,
                        'completed',
                        'Payment completed successfully'
                    ));
                } else {
                    // Payment failed or cancelled
                    $transaction->update([
                        'status' => TransactionStatus::FAILED,
                        'failed_at' => now(),
                        'failure_reason' => $result['result_description'],
                        'gateway_response' => $result['raw_callback'],
                    ]);

                    $order->update([
                        'payment_status' => PaymentStatus::FAILED,
                        'payment_note' => "M-Pesa payment failed: {$result['result_description']}",
                    ]);

                    DB::commit();

                    Log::info('M-Pesa payment failed/cancelled', [
                        'order_id' => $order->id,
                        'transaction_id' => $transaction->id,
                        'reason' => $result['result_description'],
                    ]);

                    // Broadcast failure event
                    broadcast(new PaymentCompleted(
                        $order->user_id,
                        $order->id,
                        'failed',
                        $result['result_description']
                    ));
                }

                // Always return success to Safaricom to stop retries
                return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
            } catch (\Exception $e) {
                DB::rollBack();
                Log::error('M-Pesa callback processing error', [
                    'error' => $e->getMessage(),
                    'order_id' => $order->id ?? null,
                ]);
                return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
            }
        } catch (\Exception $e) {
            Log::error('M-Pesa callback error', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return response()->json(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
        }
    }
}

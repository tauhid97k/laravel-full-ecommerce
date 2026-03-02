# Gift Card System (Claim-Based, Account-Bound, Production Ready)

This document defines a clean, secure, and scalable gift card system for an eCommerce platform.

It supports:
- Gift card as a product with fixed variants
- Claim-based gifting (no forced pre-account)
- Strict account-bound usage (non-shareable)
- Ledger-based financial tracking
- Full admin auditability
- Product-level traceability for purchases made with gift cards

Design goals:
Simple. Secure. Auditable. Production-ready.

---

# 1. Core Principles

1. Buyer MUST have an account.
2. Recipient does NOT need an account at purchase time.
3. Gift card becomes account-bound after claim.
4. Only the owner (recipient_user_id) can use it.
5. If bought for self → only buyer can use it.
6. Balance changes must always go through ledger entries.
7. Every redemption must link to an order for traceability.

Gift cards are stored-value credit (liability), not coupons.

---

# 2. Gift Card as a Product

In your product catalog:

Product: "Store Gift Card"

Variants:
- 1000
- 2000
- 5000

When purchased:
- Normal order flow
- After payment success → gift card record created
- Ledger entry: ISSUE +amount

---

# 3. Database Structure (Important Columns Only)

You can adapt names to your existing schema.

---

## 3.1 gift_cards

Core:
- id (UUID)
- code (unique, indexed)
- original_amount (decimal)
- balance (decimal)
- currency
- status (enum)

Ownership:
- purchaser_user_id (FK → users, NOT NULL)
- recipient_email (nullable)
- recipient_user_id (nullable FK → users)

Claim:
- claim_token (nullable, unique, 32+ chars)
- claimed_at (nullable timestamp)

Other:
- product_variant_id (FK)
- expires_at (nullable)
- created_at
- activated_at


### Ownership Rules

If bought for self:
- purchaser_user_id = X
- recipient_user_id = X
- claim_token = NULL
- status = CLAIMED

If gifted:
- purchaser_user_id = X
- recipient_user_id = NULL (until claim)
- recipient_email = provided email
- claim_token = generated
- status = ACTIVE

After claim:
- recipient_user_id = Y
- claimed_at = now
- status = CLAIMED

Only recipient_user_id can redeem.
Purchaser CANNOT redeem gifted cards after claim.

This prevents sharing and cross-account usage.

---

## 3.2 gift_card_transactions (Ledger)

- id (UUID)
- gift_card_id (FK)
- type (ISSUE, REDEEM, REFUND_REDEEM, EXPIRE, ADMIN_ADJUST)
- amount (positive or negative)
- order_id (nullable FK → orders)
- created_at
- created_by (system/admin id optional)

Rule:
Never update balance without inserting a ledger entry.

Balance = original_amount + SUM(all transaction amounts)

You may cache balance column but ledger is source of truth.

---

## 3.3 orders (Important Addition)

Add:
- gift_card_amount_used (decimal, default 0)

This makes reporting easier.

---

# 4. Status Lifecycle

- PENDING
- ACTIVE
- CLAIMED
- PARTIALLY_USED
- FULLY_USED
- EXPIRED
- CANCELLED

Flow examples:

Self purchase → CLAIMED
Gift purchase → ACTIVE → CLAIMED → PARTIALLY_USED → FULLY_USED

---

# 5. Purchase Flow

Buyer must be logged in.

Steps:

1. Select gift card variant
2. Choose:
   - Send to myself
   - Send as gift
3. Enter recipient email + optional message
4. Complete payment

System creates gift_cards:

If self:
- recipient_user_id = purchaser_user_id
- status = CLAIMED

If gift:
- recipient_user_id = NULL
- claim_token generated
- status = ACTIVE

Ledger:
- ISSUE +amount

Email sent with secure claim button.

---

# 6. Claim Flow (Secure, Account-Bound)

Email contains:
- Buyer name
- Amount
- Message
- Expiry

Button:
"Claim Your Gift Card"

Link:
/claim-gift?token=secure_token

Flow:

If logged in:
- Assign recipient_user_id
- claimed_at = now
- status = CLAIMED
- Invalidate claim_token

If not logged in:
- Redirect to signup/login
- After auth → assign gift card

After claim:
Only recipient_user_id can redeem.

---

# 7. Redemption Rules (Strict Ownership)

At checkout:

System only shows gift cards where:
- recipient_user_id = current_user
- status in (CLAIMED, PARTIALLY_USED)
- balance > 0
- not expired

Gift cards cannot be manually entered by code for another account.

This prevents sharing.

---

# 8. Checkout Experience (Option A - Recommended)

On checkout page:

Section: "Available Gift Cards"

Show:
- Card amount
- Remaining balance
- Expiry
- Coupon Box

User selects one card at a time.

System applies:

usable_amount = min(order_total, selected_card.balance)

Insert ledger:
REDEEM -usable_amount (linked to order_id)

Update:
- balance
- order.gift_card_amount_used

If balance > 0 → PARTIALLY_USED
If balance = 0 → FULLY_USED

---

# 9. Concurrency & Locking (Critical)

When redeeming:

BEGIN TRANSACTION
SELECT balance FROM gift_cards WHERE id = ? FOR UPDATE
Validate ownership and balance
Insert ledger entry
Update balance
Update order
COMMIT

Prevents double spending.

---

# 10. Order Cancellation & Refund

If order used gift card amount:

On cancellation:
- Insert REFUND_REDEEM +amount
- Restore balance
- Update status

Refund priority:
1. Restore gift card first
2. Refund payment gateway second

Ledger ensures full audit trail.

---

# 11. Product Traceability (Very Important)

Each REDEEM transaction links to order_id.

Through order → order_items → products

This allows:
- Admin to see which products were purchased using gift cards
- Filtering orders where gift_card_amount_used > 0
- Financial reporting

Admin can filter:
- Orders paid fully by gift card
- Orders partially paid by gift card
- Specific gift card usage history

Complete audit trail always available.

---

# 12. Admin Dashboard Capabilities

Admin can:

- View all gift cards
- Filter by status
- Filter by claimed/unclaimed
- Filter by purchaser
- Filter by recipient
- Filter by usage (used / unused / partial)
- Search by code
- View full ledger history
- View linked orders
- Extend expiry
- Cancel card
- Insert ADMIN_ADJUST transaction

Admin cannot:
- Edit balance directly

Everything must create a ledger entry.

---

# 13. User Dashboard

## Purchaser View

Show:
- Amount
- Recipient email
- Claimed or not
- Remaining balance
- Expiry
- Resend claim email (if unclaimed)


## Recipient (Owner) View

"My Gift Cards"

Show:
- Original amount
- Used amount
- Remaining balance
- Expiry
- Status
- Transaction history
- Orders where used

Clear and transparent.

---

# 14. Expiry Handling

If expires with remaining balance:

Insert ledger:
EXPIRE -remaining_balance

Update:
- balance = 0
- status = EXPIRED

Keeps accounting clean.

---

# 15. Edge Cases Covered

- Cannot use another user's card
- Cannot use unclaimed card
- Cannot double spend (row locking)
- Partial usage supported
- Full audit history maintained
- Refund restores balance properly
- Gifted card no longer usable by purchaser after claim
- All redemptions tied to orders and products

---

# 16. Accounting Integrity

When sold:
- Increase cash
- Increase liability

When redeemed:
- Decrease liability
- Recognize revenue

When expired:
- Recognize breakage income

Ledger guarantees proof of every movement.

---

# Final Summary

This architecture ensures:

- Account-bound, non-shareable gift cards
- Secure claim-based gifting
- Clean checkout UX
- Strong financial audit trail
- Product-level traceability
- Clear admin reporting
- Proper locking and edge-case handling

Simple. Elegant. Safe. Production-ready.


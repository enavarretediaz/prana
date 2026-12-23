# Security Specification — Vínculo Marketplace & Payments

## 1. Data Invariants
1. **Owner-Isolated Profiles, Cards & Bookmarks**: `/users/{userId}`, `/users/{userId}/paymentMethods/{cardId}`, and `/users/{userId}/savedListings/{listingId}` are readable and writable exclusively by the verified owner (`request.auth.uid == userId`). Blanket `list` on `/users` is denied. Payment methods store only `brand`, `last4` (`^[0-9]{4}$`), expiry month/year, and holder name—never raw PAN or CVV.
2. **29 €/month Paid Seller Gate**: `/subscriptions/{userId}` is private to its owner, enforces `plan == 'vendedor_29'` and `priceEur == 29`, and publishing new `/offerings/{offeringId}` or `/retreats/{retreatId}` requires `get(/databases/$(database)/documents/subscriptions/$(request.auth.uid)).data.status == 'activa'`.
3. **Immutable Listing Ownership & Public Status Filtering**: Public `get` and `list` on `/offerings` and `/retreats` return only active listings (`status == 'abierta'` / `status == 'abierto'`) unless queried by the owner.
4. **Action-Based Ticket & Booking Integrity**: `/bookings/{bookingId}` binds `clientId == request.auth.uid` on creation, validates referenced target existence (`cat_*` baseline or live Firestore doc), prevents mutation of payment/ticket identity fields on update, allows buyer reminder updates (`reminderEnabled`, `reminderLead`), buyer cancellation, and seller confirmation/cancellation, and locks terminal `'cancelada'` bookings.

## 2. The "Dirty Dozen" Payloads (Expected `PERMISSION_DENIED`)
1. Unauthenticated read on `/users/{uid}/paymentMethods/{cardId}` -> denied.
2. Saving a card with `last4: "4242424242424242"` (length > 4) or non-digit characters -> denied by regex/size guard.
3. Cross-user read or write on `/subscriptions/{otherUid}` -> denied.
4. Activating `/subscriptions/{uid}` with `priceEur: 0` or `plan: "free"` -> denied (`priceEur == 29 && plan == 'vendedor_29'`).
5. Publishing an `/offerings/{id}` without an active `/subscriptions/{uid}` (`status == 'activa'`) -> denied by Master Gate `get()`.
6. Spoofing `facilitatorId` or `organizerId` on listing creation -> denied.
7. Shadow update injecting `isAdmin: true` on `/users/{uid}` -> denied by `affectedKeys().hasOnly(...)` and `isValidUser()`.
8. Mutating `totalPriceEur`, `ticketCode`, or `clientId` during a booking update -> denied by `affectedKeys().hasOnly(...)` and immutability checks.
9. Updating a booking whose status is already `'cancelada'` -> denied by terminal state lock.
10. Buyer confirming their own `'pendiente'` booking as `'confirmada'` via update -> denied (only `providerId` can confirm pending bookings).
11. Injecting 1MB string into `intentionNote` or oversized doc ID (>128 chars / invalid charset) -> denied by `isValidId()` and `.size()` checks.
12. Unscoped `list` on `/bookings` or `/users/{uid}/paymentMethods` without matching `uid` constraint -> denied.

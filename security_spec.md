# QuickQueue Security Specification

## Data Invariants
1. A user can only read their own private profile (split collection or strict ID check).
2. A business can only be managed by its owner.
3. A booking must have a valid user, business, and service.
4. Users can only join a queue if the business is open.
5. Users can only cancel their own bookings.
6. Business owners can update booking status for their own business.
7. Services can only be modified by the business owner.

## The Dirty Dozen (Attacker Payloads)
1. **The Identity Spoof**: Create a profile with `userId` of another user.
2. **The Role Escalation**: Update my own profile to `role: 'business_owner'` if I'm a customer (wait, maybe this is allowed, but we should control *what* they can modify). Actually, let's say roles are assigned at signup and shouldn't be easily changed to admin-like roles if we had any.
3. **The Business Hijack**: Update `owner_id` of a business I don't own.
4. **The Phantom Booking**: Create a booking for a business that doesn't exist.
5. **The Queue Jumper**: Set my own `queue_number` to 1 when current is 50.
6. **The Status Sabotage**: Cancel someone else's booking as a customer.
7. **The Price Manipulation**: Update service prices for a business I don't own.
8. **The PII Leak**: Read the list of all users' emails.
9. **The Notification Spam**: Create notifications for other users.
10. **The Open/Close Prank**: Change `open_status` of a business as a customer.
11. **The Overwrite Attack**: Update a completed booking to 'pending' again.
12. **The Shadow Field**: Adding `isAdmin: true` to a user profile.

## Verification
Rules will be tested against these invariants.

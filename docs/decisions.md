# Engineering decisions

1. **Modular monolith.** One NestJS app with clear modules. Microservices would add operational cost with no benefit at this scale.
2. **Application status lifecycle.** `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `WITHDRAWN`. Final states are immutable; reconsideration needs its own designed workflow.
3. **BMU snapshot on the application.** `FinancingApplication.bmuId` records the BMU at submission, so history survives a fisher changing BMU later.
4. **Guarantor consent is mandatory.** A guarantor is third-party personal data; `consentGivenAt` is required.
5. **Verified guarantor before approval.** The guarantee is the substitute for collateral, so it must be checked.
6. **Double-decision protection.** Transitions use a conditional `updateMany` inside a transaction.
7. **404 for foreign records.** Fishers asking for someone else's application get "not found", so IDs cannot be probed.
8. **Decimal money.** Amounts are `Decimal(12,2)` in KES, never floats.
9. **Refresh token rotation.** Refresh tokens are stored hashed, rotate on every use, and are revoked on logout or suspension.
10. **Audit trail.** Status history, audit log and notifications are written in the same transaction as the change.
11. **Limit of two open applications per fisher.** Prevents spam and keeps the review queue manageable.

# Security Specification - BarStock Manager

## 1. Data Invariants
- Todos os produtos devem ter um `code` manual único e `type` (unit, dose, combo).
- `costPrice` e `sellPrice` devem ser números positivos.
- `stockQuantity` não pode ser negativo.
- Vendas (`Sales`) devem registrar o lucro correto (`totalProfit = totalAmount - totalCost`).
- `InventoryLog` deve refletir a mudança real de estoque.

## 2. The Dirty Dozen Payloads (Rejection Tests)
1. **Identity Spoofing**: Attempt to create a product with an arbitrary `id` or modify someone else's product (if multi-user, currently single user admin context).
2. **Price Manipulation**: Sale with `totalAmount` lower than sum of items.
3. **Ghost Fields**: Adding `isPromoted: true` to a product.
4. **Invalid Type**: Setting `type: "car"` on a product.
5. **Zero/Negative Price**: Setting `costPrice: -10`.
6. **Orphaned Logs**: Creating an `InventoryLog` for a non-existent `productId`.
7. **Bypass Stock**: Sale that doesn't decrease `stockQuantity`.
8. **Unauthorized Write**: Writing to `sales` or `inventoryLogs` without being authenticated.
9. **Code Duplication**: (Hard to enforce in rules alone without complex `get()` checks, but we'll try).
10. **PII Leak**: Accessing internal admin settings (if any).
11. **Action-Less Update**: Updating a product's stock without a corresponding log (can't fully enforce atomicity in rules without `existsAfter`).
12. **Malicious ID**: Creating a product with ID `....//etc/passwd`.

## 3. Test Runner (Draft)
I will implement rules that prevent these common vulnerabilities.

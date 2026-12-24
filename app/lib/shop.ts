/**
 * Master switch for the merch shop. While false: /shop pages redirect home,
 * the cart and every link to it disappear, and no new payment can start.
 * The Stripe webhook stays on so an order already paid for is still fulfilled.
 *
 * Before setting this to true: create-payment-intent adds up the prices the
 * browser sends. Look the prices up from Printful on the server first.
 */
export const SHOP_OPEN: boolean = false;

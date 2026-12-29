/** Draft store policies. The owner should review and approve these before launch. */
export const POLICIES: { slug: string; title: string; body: [string, string[]][] }[] = [
  { slug: "shipping", title: "Shipping policy", body: [
    ["Where we deliver", ["We deliver to addresses in India. You will need a valid six digit PIN code at checkout."]],
    ["Delivery charge", ["Any delivery charge is shown in your cart before you pay. When no charge is shown, delivery is included in the book price."]],
    ["Tracking", ["When your books are shipped we add the courier and tracking number to your order page. You can open it from your account or from Track your order."]],
  ] },
  { slug: "returns", title: "Returns and refunds", body: [
    ["Damaged, wrong or missing books", ["If a book arrives damaged or is not the one you ordered, contact us with your order number and a photo. We will arrange a replacement or a refund."]],
    ["Cancelling an order", ["You can cancel an order from your order page until it has been packed. After that, please contact us."]],
    ["Refunds", ["Refunds for online payments go back to the account or card you paid with. Banks can take several working days to show the amount."]],
  ] },
  { slug: "privacy", title: "Privacy policy", body: [
    ["What we collect", ["We collect your name, email address, phone number, delivery address and order history when you shop, and the details you give in an enquiry form."]],
    ["How we use it", ["We use this information to deliver your order, answer your questions and keep required business records. We do not sell your information."]],
    ["Payments", ["Online payments are processed by Razorpay. We do not see or store your card, UPI or bank login details."]],
    ["On your device", ["We store a sign-in cookie, and we keep your cart and wishlist in your browser."]],
    ["Your choices", ["Contact us to see, correct or delete the information we hold about you."]],
  ] },
  { slug: "terms", title: "Terms of use", body: [
    ["Orders and prices", ["Prices are in Indian rupees. An order is confirmed once payment succeeds, or straight away when you choose cash on delivery. If we cannot supply a book we will refund you for it."]],
    ["Copyright", ["Our books, sample pages, logo and the Shiva character belong to Shivtech Publications. Please do not copy or distribute them without written permission."]],
    ["Your account", ["Keep your password private. Tell us if you think someone else has used your account."]],
  ] },
];

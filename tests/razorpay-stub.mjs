/** Stand-in for the Razorpay API in tests. Payment ids say what should happen: pay_auth_*, pay_cap_*, pay_fail_*. */
import http from "node:http";
const orders = new Map(), captured = new Set();
http.createServer((req, res) => {
  let raw = "";
  req.on("data", (d) => (raw += d)).on("end", () => {
    const send = (c, o) => { res.writeHead(c, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
    if (req.url === "/ok") return send(200, {});
    if (req.headers.authorization !== `Basic ${Buffer.from("rzp_test_key:rzp_test_secret").toString("base64")}`) return send(401, {});
    const body = raw ? JSON.parse(raw) : {};
    if (req.url === "/orders") { const id = `order_${Math.random().toString(36).slice(2)}`; orders.set(id, body.amount); return send(200, { id }); }
    const [, , pid, action] = req.url.split("/"); // pay_auth_order_xxx or pay_cap_order_xxx
    const oid = pid.replace(/^pay_(auth|cap|fail)_/, "");
    if (!orders.has(oid)) return send(404, {});
    if (action === "capture") captured.add(pid);
    send(200, { id: pid, order_id: oid, amount: orders.get(oid), currency: "INR", status: pid.startsWith("pay_fail") ? "failed" : pid.startsWith("pay_cap") || captured.has(pid) ? "captured" : "authorized" });
  });
}).listen(Number(process.argv[2] ?? 4100), "127.0.0.1");

/** Realistic code to try the audit on. The names and numbers are made up. */
export const AUDIT_SAMPLES: { id: string; name: string; note: string; code: string }[] = [
  { id: "orders", name: "Orders page", note: "Sample data. It has several problems.", code: `import { useState } from "react";
import { Trash } from "lucide-react";

export function Orders({ orders }) {
  const [query, setQuery] = useState("");

  async function refund(id) {
    await fetch("/api/refunds", { method: "POST", body: id });
  }

  return (
    <div className="rounded-xl border bg-white p-6">
      <h1>Orders</h1>
      <h3 className="text-gray-400">December</h3>
      <input placeholder="Search orders" value={query} onChange={(e) => setQuery(e.target.value)} />
      {orders.map((order) => (
        <div key={order.id} className="rounded-lg border p-4" onClick={() => open(order.id)}>
          <img src={order.photo} />
          <p>{order.customer}</p>
          <button type="button" onClick={() => refund(order.id)}>Refund</button>
          <button type="button" className="h-4 w-4"><Trash /></button>
        </div>
      ))}
    </div>
  );
}
` },
  { id: "signup", name: "Sign-up form", note: "Sample data. Smaller problems.", code: `export function SignUp({ onSubmit, clear }) {
  return (
    <form onSubmit={onSubmit}>
      <h2>Join the studio</h2>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="email" />
      <input type="password" placeholder="Password" />
      <div>
        <button type="submit" className="bg-blue-600 text-white">Join</button>
        <button onClick={clear} className="bg-blue-600 text-white">Clear</button>
      </div>
    </form>
  );
}
` },
  { id: "good", name: "A good page", note: "Sample data. The audit should leave it alone.", code: `export function Bookings({ bookings, onFind }) {
  return (
    <main>
      <h1>Your bookings</h1>
      <form onSubmit={onFind}>
        <label htmlFor="class">Find a class</label>
        <input id="class" name="class" />
        <button type="submit">Find</button>
      </form>
      <h2>Upcoming</h2>
      <ul>
        {bookings.map((booking) => (
          <li key={booking.id}>
            <img src={booking.photo} alt="" />
            <a href={\`/bookings/\${booking.id}\`}>{booking.name}</a>
          </li>
        ))}
      </ul>
    </main>
  );
}
` },
];

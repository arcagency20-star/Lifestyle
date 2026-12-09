"use client";

import { useMemo, useState } from "react";

type Customer = {
  id: string;
  full_name: string;
  created_at: string;
  plan_key: string | null;
  membership_status: string | null;
};

export function CustomerDirectory({ customers }: { customers: Customer[] }) {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return customers;
    return customers.filter((customer) =>
      customer.full_name.toLowerCase().includes(term) ||
      customer.id.toLowerCase().includes(term) ||
      (customer.plan_key || "").toLowerCase().includes(term) ||
      (customer.membership_status || "").toLowerCase().includes(term)
    );
  }, [customers, query]);

  return <section className="crm-panel">
    <div className="crm-directory-toolbar">
      <label className="crm-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, membership or customer reference" aria-label="Search customers" /></label>
      <span className="crm-count">{visible.length} of {customers.length} records</span>
    </div>
    <div className="crm-table-wrap"><table className="crm-table"><thead><tr><th>Customer</th><th>Membership</th><th>Status</th><th>Joined</th><th>Customer reference</th></tr></thead><tbody>
      {visible.map((customer) => <tr key={customer.id}>
        <td><strong>{customer.full_name}</strong></td>
        <td>{customer.plan_key ? customer.plan_key.replaceAll("-", " ") : "No membership"}</td>
        <td><span className={"crm-status " + (customer.membership_status || "none")}>{customer.membership_status || "not started"}</span></td>
        <td>{new Date(customer.created_at).toLocaleDateString()}</td>
        <td><code>{customer.id.slice(0, 8).toUpperCase()}</code></td>
      </tr>)}
      {visible.length === 0 && <tr><td colSpan={5} className="crm-empty-cell">No matching customers found.</td></tr>}
    </tbody></table></div>
  </section>;
}

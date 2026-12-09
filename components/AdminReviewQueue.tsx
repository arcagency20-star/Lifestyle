"use client";

import { useEffect, useState } from "react";

type Application = {
  id: string;
  auth_user_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  specialty: string;
  biography: string | null;
  qualifications: string[];
  years_experience: number | null;
  website_url: string | null;
  review_status: "pending" | "approved" | "rejected";
  submitted_at: string;
};

const specialtyNames: Record<string, string> = {
  fitness_coach: "Fitness coach",
  nutritionist: "Nutritionist",
  psychologist: "Psychologist",
  other: "Other wellbeing professional",
};

export function AdminReviewQueue({ initialApplications }: { initialApplications: Application[] }) {
  const [applications, setApplications] = useState(initialApplications);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("pending");

  async function decide(id: string, status: "approved" | "rejected") {
    setBusy(id);
    setMessage("");
    try {
      const response = await fetch("/api/admin/worker-applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update application.");
      setApplications((items) => items.map((item) => item.id === id ? { ...item, review_status: status } : item));
      setMessage(status === "approved" ? "Application approved and worker access assigned." : "Application rejected.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update application.");
    } finally {
      setBusy(null);
    }
  }

  const visible = applications.filter((item) => filter === "all" || item.review_status === filter);
  return <section className="crm-panel">
    <div className="crm-panel-heading">
      <div><span className="crm-eyebrow">PROFESSIONAL ONBOARDING</span><h2>Worker applications</h2><p>Review applicants and grant worker access to linked accounts.</p></div>
      <select className="crm-select" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter applications">
        <option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All applications</option>
      </select>
    </div>
    {message && <p className="crm-feedback" role="status">{message}</p>}
    {visible.length === 0 ? <div className="crm-empty"><strong>No {filter === "all" ? "" : filter + " "}applications</strong><p>New worker applications will appear here when submitted.</p></div> :
      <div className="crm-application-list">{visible.map((item) => <article className="crm-application" key={item.id}>
        <div className="crm-application-top"><div><h3>{item.full_name}</h3><p>{specialtyNames[item.specialty] || item.specialty} · Submitted {new Date(item.submitted_at).toLocaleDateString()}</p></div><span className={"crm-status " + item.review_status}>{item.review_status}</span></div>
        <div className="crm-application-meta"><span>{item.email}</span>{item.phone && <span>{item.phone}</span>}{item.years_experience !== null && <span>{item.years_experience} years' experience</span>}</div>
        {item.biography && <p className="crm-bio">{item.biography}</p>}
        <div className="crm-qualifications"><strong>Qualifications</strong><p>{item.qualifications?.length ? item.qualifications.join(", ") : "Not provided"}</p></div>
        {!item.auth_user_id && item.review_status === "pending" && <p className="crm-warning">This applicant has not linked a Lifestyle account. Link their account before approval to grant secure worker access.</p>}
        {item.review_status === "pending" && <div className="crm-actions">
          <button className="crm-button crm-button-light" disabled={busy === item.id} onClick={() => decide(item.id, "rejected")}>Reject</button>
          <button className="crm-button crm-button-primary" disabled={busy === item.id || !item.auth_user_id} onClick={() => decide(item.id, "approved")}>{busy === item.id ? "Saving…" : "Approve & grant access"}</button>
        </div>}
      </article>)}</div>}
  </section>;
}

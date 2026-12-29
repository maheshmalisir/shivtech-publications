import type { Metadata } from "next";
import { BulkForm } from "@/components/enquiry-forms";
import { Shiva } from "@/components/mascot";
import { Crumbs } from "@/components/page-head";
export const metadata: Metadata = { title: "School and bulk orders", description: "Request a quotation for Shivtech Publications books for your school, junior college, coaching class, library or bookshop.", alternates: { canonical: "/bulk-orders" } };
export default function Bulk() {
  return (
    <>
      <div className="overflow-hidden bg-sun-soft"><div className="wrap grid items-end gap-4 pt-5 md:grid-cols-[1.4fr_1fr]"><div className="self-center pb-6 md:pb-12"><Crumbs items={[["School and bulk orders"]]} /><h1 className="mt-3">Books for your whole school or class</h1><p className="mt-3 max-w-[52ch] text-lg">Tell us what you need. We will check availability and send you a quotation. There is nothing to pay now.</p></div><Shiva pose="teacher" eager sizes="380px" className="h-52 w-full md:h-72" /></div></div>
      <div className="wrap max-w-3xl pt-10"><h2 className="mb-6">Request a quotation</h2><BulkForm /></div>
    </>
  );
}

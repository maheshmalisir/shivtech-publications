import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Shiva } from "@/components/mascot";
import { Crumbs } from "@/components/page-head";
export const metadata: Metadata = { title: "About us", description: "Shivtech Publications publishes books for SSC, HSC, entrance exams and computer learning.", alternates: { canonical: "/about" } };
export default function About() {
  return (
    <div className="wrap max-w-5xl pt-5"><Crumbs items={[["About us"]]} />
      <div className="mt-6 grid items-center gap-10 md:grid-cols-[1.5fr_1fr]"><div className="prose text-lg"><h1>About Shivtech Publications</h1>
        <p>Shivtech Publications publishes educational books for students in Std. 10 SSC, Std. 11 Science and Std. 12 Science, along with computer books for Std. 1 to 10.</p>
        <p>Our Shiv series cover the SSC and HSC board years and the NEET, JEE and MHT-CET entrance exams. Each series has a clear purpose, so students and parents can choose with confidence.</p><p><Link className="link" href="/series">See all our series</Link></p></div>
        <Image src="/brand/logo.png" alt="Shiv Tech Publications, Technology + Science" width={429} height={387} className="mx-auto w-64" /></div>
      <div className="mt-14 flex flex-col items-center gap-6 rounded-[20px] bg-sky p-8 sm:flex-row"><Shiva pose="globe" sizes="240px" className="h-52 w-52 shrink-0" /><div className="text-lg"><h2>Meet Shiva</h2><p className="mt-2 max-w-[52ch]">Shiva is the Shivtech robot. You will find him in our books and all over this store, reading, thinking, experimenting and cheering students on.</p></div></div></div>
  );
}

"use client";
import { Empty } from "@/components/empty";
export default function ErrorPage() { return <div className="wrap"><Empty pose="think" title="Something went wrong"><p>Please try again. If it keeps happening, contact us.</p><button className="btn mt-5" onClick={() => location.reload()}>Try again</button></Empty></div>; }

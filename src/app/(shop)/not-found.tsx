import Link from "next/link";
import { Empty } from "@/components/empty";
export default function NotFound() { return <div className="wrap"><Empty pose="observe" title="We could not find that page"><p>The link may be old, or the book may have moved.</p><Link href="/books" className="btn mt-5">Browse all books</Link></Empty></div>; }

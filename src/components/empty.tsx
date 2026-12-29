import { Shiva } from "./mascot";
export const Empty = ({ pose, title, children }: { pose: string; title: string; children: React.ReactNode }) => (
  <div className="mx-auto max-w-md py-14 text-center"><Shiva pose={pose} sizes="200px" className="mx-auto h-44 w-48" /><h2 className="mt-5">{title}</h2><div className="mt-2 text-lg">{children}</div></div>
);

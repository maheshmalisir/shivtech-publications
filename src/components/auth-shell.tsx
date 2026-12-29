import { Shiva } from "./mascot";
export const AuthShell = ({ title, intro, pose, children }: { title: string; intro?: string; pose: string; children: React.ReactNode }) => (
  <div className="wrap grid max-w-5xl items-stretch gap-10 pt-10 md:grid-cols-2">
    <div className="mx-auto w-full max-w-md self-center"><h1 className="!text-[clamp(1.8rem,1.3rem+2vw,2.5rem)]">{title}</h1>{intro && <p className="mt-2 text-lg">{intro}</p>}<div className="mt-6">{children}</div></div>
    <div className="hidden items-end justify-center overflow-hidden rounded-[20px] bg-sky md:flex md:min-h-[30rem]"><Shiva pose={pose} sizes="380px" className="h-96 w-96" /></div>
  </div>
);

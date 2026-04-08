import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <span className="text-lg font-bold text-primary-foreground">QJ</span>
        </div>
        <span className="text-xl font-bold">Quad-J Lending</span>
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}

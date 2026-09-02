import { PageTransition } from "@/components/storefront/PageTransition";

export default function StorefrontTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PageTransition>{children}</PageTransition>;
}

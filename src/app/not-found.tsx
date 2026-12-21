import Link from "next/link";
import { getT } from "@/lib/i18n";
import { EmptyState } from "@/components/ui";
export default async function NotFound() {
  const { t } = await getT();
  return <EmptyState title={t("not_found")} action={<Link href="/" className="text-brand underline">{t("go_home")}</Link>} />;
}

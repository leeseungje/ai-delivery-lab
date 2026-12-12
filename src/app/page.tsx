import { LabDashboard } from "@/components/lab-dashboard";
import { hasModelCredentials } from "@/lib/harness";
import { getCharacterImageCredentials } from "@/lib/character-image";

export default function Home() {
  return <LabDashboard aiCustomization={process.env.GITHUB_PAGES !== "true" && hasModelCredentials()} aiImages={Boolean(getCharacterImageCredentials())} />;
}

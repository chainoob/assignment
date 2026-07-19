import { redirect } from "next/navigation";

export default function Home() {
  // Automatically route traffic to protected visualization engine
  redirect("/visualize");
}

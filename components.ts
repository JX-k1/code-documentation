import { defineComponents } from "blume";
import NavigationLayout from "./components/NavigationLayout.astro";

export default defineComponents({
  layout: { Layout: NavigationLayout },
});

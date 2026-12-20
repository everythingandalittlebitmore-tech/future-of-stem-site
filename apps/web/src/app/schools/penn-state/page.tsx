import { permanentRedirect } from "next/navigation";

// Penn State is not a Future of STEM chapter. Old links go to Find your campus.
export default function PennStateRedirect() {
  permanentRedirect("/start");
}

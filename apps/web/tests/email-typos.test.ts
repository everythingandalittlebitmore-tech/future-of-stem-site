import { expect, it } from "vitest";
import { emailTypo } from "@/lib/public-site/email-typos";

it("catches common slips in an address and leaves the rest alone", () => {
  expect(emailTypo("sam@gmial.com")).toBe("sam@gmail.com");
  expect(emailTypo("sam@gmail.con")).toBe("sam@gmail.com");
  expect(emailTypo("sam@yaho.com")).toBe("sam@yahoo.com");
  expect(emailTypo("sam@school.ogr")).toBe("sam@school.org");
  expect(emailTypo("sam@clemson.eud")).toBe("sam@clemson.edu");
  for (const fine of ["sam@gmail.com", "sam@school.k12.sc.us", "sam@greenville.org", "sam@mail.com", "sam@email.com", "sam", ""]) expect(emailTypo(fine), fine).toBe("");
});

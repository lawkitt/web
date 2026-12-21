// All the people and firms in the example are fictional.
export const names = {
  firm: ["Marsh & Cole", "ORG_1"],
  addressee: ["Daniel Okafor", "PERSON_1"],
  email: ["d.okafor@example.com", "EMAIL_1"],
  client: ["Brightwater Foods", "ORG_2"],
  carrier: ["Northgate Logistics", "ORG_3"],
  place: ["14 Harbour Row", "ADDRESS_1"],
  witness: ["Priya Raman", "PERSON_2"],
} as const;
export type Name = keyof typeof names;
export const identifiers = Object.keys(names) as Name[];

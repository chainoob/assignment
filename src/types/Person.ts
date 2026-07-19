export interface Person {
  id: string; // Dynamic or stable key calculated by Row Identifier
  name: string;
  company: string;
  country: string;
  netWorth: number;
  photo?: string;
}

export interface AirportRecord {
  code: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  complexity: "regional" | "major" | "hub";
  international: boolean;
}

export const AIRPORTS: AirportRecord[] = [
  { code: "DFW", name: "Dallas/Fort Worth International Airport", city: "Dallas", country: "United States", lat: 32.8998, lng: -97.0403, complexity: "hub", international: true },
  { code: "DAL", name: "Dallas Love Field", city: "Dallas", country: "United States", lat: 32.8471, lng: -96.8518, complexity: "major", international: false },
  { code: "JFK", name: "John F. Kennedy International Airport", city: "New York", country: "United States", lat: 40.6413, lng: -73.7781, complexity: "hub", international: true },
  { code: "MAD", name: "Adolfo Suarez Madrid-Barajas Airport", city: "Madrid", country: "Spain", lat: 40.4983, lng: -3.5676, complexity: "hub", international: true },
  { code: "BCN", name: "Josep Tarradellas Barcelona-El Prat Airport", city: "Barcelona", country: "Spain", lat: 41.2974, lng: 2.0833, complexity: "major", international: true },
  { code: "HYD", name: "Rajiv Gandhi International Airport", city: "Hyderabad", country: "India", lat: 17.2403, lng: 78.4294, complexity: "hub", international: true },
  { code: "BLR", name: "Kempegowda International Airport", city: "Bengaluru", country: "India", lat: 13.1986, lng: 77.7066, complexity: "hub", international: true },
  { code: "BOM", name: "Chhatrapati Shivaji Maharaj International Airport", city: "Mumbai", country: "India", lat: 19.0896, lng: 72.8656, complexity: "hub", international: true },
  { code: "FRA", name: "Frankfurt Airport", city: "Frankfurt", country: "Germany", lat: 50.0379, lng: 8.5622, complexity: "hub", international: true },
  { code: "LHR", name: "Heathrow Airport", city: "London", country: "United Kingdom", lat: 51.47, lng: -0.4543, complexity: "hub", international: true },
  { code: "DXB", name: "Dubai International Airport", city: "Dubai", country: "United Arab Emirates", lat: 25.2532, lng: 55.3657, complexity: "hub", international: true },
  { code: "DOH", name: "Hamad International Airport", city: "Doha", country: "Qatar", lat: 25.2731, lng: 51.6081, complexity: "hub", international: true }
];

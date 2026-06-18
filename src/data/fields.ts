import fieldIndoor from "@/assets/field-indoor.jpg";
import fieldOutdoor from "@/assets/field-outdoor.jpg";
import fieldStadium from "@/assets/field-stadium.jpg";

export type FieldSize = "5" | "7" | "9" | "11";
export type TurfType = "artificial" | "natural";
export type Environment = "indoor" | "outdoor";

export type Amenity =
  | "parking"
  | "shower"
  | "floodlight"
  | "bibs"
  | "ball"
  | "cafe";

export const AMENITY_LABELS: Record<Amenity, string> = {
  parking: "ที่จอดรถ",
  shower: "ห้องอาบน้ำ",
  floodlight: "ไฟสปอตไลท์",
  bibs: "ฟรีเอี๊ยม",
  ball: "ฟรีลูกบอล",
  cafe: "คาเฟ่/ร้านน้ำ",
};

export const SIZE_LABELS: Record<FieldSize, string> = {
  "5": "5 คน (ฟุตซอล)",
  "7": "7 คน",
  "9": "9 คน",
  "11": "11 คน",
};

export const TURF_LABELS: Record<TurfType, string> = {
  artificial: "หญ้าเทียม",
  natural: "หญ้าแท้",
};

export const ENV_LABELS: Record<Environment, string> = {
  indoor: "ในร่ม",
  outdoor: "กลางแจ้ง",
};

export interface Field {
  id: string;
  name: string;
  location: string;
  size: FieldSize;
  turf: TurfType;
  environment: Environment;
  basePrice: number; // off-peak / day rate per hour (THB)
  peakPrice: number; // peak rate per hour (THB)
  rating: number;
  reviews: number;
  amenities: Amenity[];
  image: string;
  description: string;
}

export interface AddonOption {
  id: string;
  label: string;
  price: number;
  unit: string;
}

export const ADDONS: AddonOption[] = [
  { id: "bibs", label: "เช่าผ้าเอี๊ยม (ชุด)", price: 100, unit: "ชุด" },
  { id: "referee", label: "จ้างกรรมการ", price: 500, unit: "เกม" },
  { id: "ball", label: "เช่าลูกฟุตบอล", price: 50, unit: "ลูก" },
  { id: "water", label: "น้ำดื่ม (แพ็ค 12 ขวด)", price: 90, unit: "แพ็ค" },
];

// Peak window: 18:00 - 22:00
export const PEAK_START = 18;
export const PEAK_END = 22;
export const OPEN_HOUR = 9;
export const CLOSE_HOUR = 23;

export const FIELDS: Field[] = [
  {
    id: "neon-arena",
    name: "Neon Arena",
    location: "ลาดพร้าว, กรุงเทพฯ",
    size: "7",
    turf: "artificial",
    environment: "outdoor",
    basePrice: 700,
    peakPrice: 1100,
    rating: 4.8,
    reviews: 214,
    amenities: ["parking", "shower", "floodlight", "bibs", "cafe"],
    image: fieldOutdoor,
    description:
      "สนาม 7 คนหญ้าเทียมเกรดพรีเมียม ไฟสปอตไลท์สว่างทั่วสนาม พร้อมที่จอดรถและคาเฟ่ เหมาะกับลีคกลางคืน",
  },
  {
    id: "indoor-dome",
    name: "Indoor Dome",
    location: "รัชดา, กรุงเทพฯ",
    size: "5",
    turf: "artificial",
    environment: "indoor",
    basePrice: 600,
    peakPrice: 900,
    rating: 4.7,
    reviews: 168,
    amenities: ["parking", "shower", "bibs", "ball", "cafe"],
    image: fieldIndoor,
    description:
      "สนามฟุตซอลในร่มปรับอากาศ เล่นได้ทุกสภาพอากาศ ไม่ต้องกลัวฝน พื้นยางคุณภาพสูงลดอาการบาดเจ็บ",
  },
  {
    id: "grand-stadium",
    name: "Grand Stadium",
    location: "บางนา, กรุงเทพฯ",
    size: "11",
    turf: "natural",
    environment: "outdoor",
    basePrice: 1500,
    peakPrice: 2400,
    rating: 4.9,
    reviews: 97,
    amenities: ["parking", "shower", "floodlight", "ball", "cafe"],
    image: fieldStadium,
    description:
      "สนามมาตรฐาน 11 คนหญ้าแท้ ขนาดเต็มสนาม พร้อมอัฒจันทร์และไฟสนามระดับการแข่งขัน",
  },
  {
    id: "city-turf",
    name: "City Turf",
    location: "อ่อนนุช, กรุงเทพฯ",
    size: "9",
    turf: "artificial",
    environment: "outdoor",
    basePrice: 900,
    peakPrice: 1400,
    rating: 4.6,
    reviews: 132,
    amenities: ["parking", "floodlight", "bibs", "ball"],
    image: fieldOutdoor,
    description:
      "สนาม 9 คนใจกลางเมือง เดินทางสะดวก ไฟสปอตไลท์ครบ เหมาะกับการนัดเตะหลังเลิกงาน",
  },
  {
    id: "pro-pitch",
    name: "Pro Pitch",
    location: "นนทบุรี",
    size: "7",
    turf: "natural",
    environment: "outdoor",
    basePrice: 800,
    peakPrice: 1250,
    rating: 4.5,
    reviews: 88,
    amenities: ["parking", "shower", "floodlight", "cafe"],
    image: fieldStadium,
    description:
      "สนามหญ้าแท้ดูแลอย่างดี บรรยากาศร่มรื่น มีห้องอาบน้ำสะอาดและที่จอดรถกว้างขวาง",
  },
  {
    id: "sky-court",
    name: "Sky Court",
    location: "พระราม 9, กรุงเทพฯ",
    size: "5",
    turf: "artificial",
    environment: "indoor",
    basePrice: 650,
    peakPrice: 950,
    rating: 4.8,
    reviews: 205,
    amenities: ["parking", "shower", "floodlight", "bibs", "ball", "cafe"],
    image: fieldIndoor,
    description:
      "สนามฟุตซอลในร่มชั้นดาดฟ้า วิวเมือง พร้อมสิ่งอำนวยความสะดวกครบครันทุกอย่าง",
  },
];

export function getField(id: string): Field | undefined {
  return FIELDS.find((f) => f.id === id);
}

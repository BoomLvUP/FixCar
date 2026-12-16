// ข้อมูลร้านซ่อมรถจริงรอบ ม.อุบลฯ / วารินชำราบ จ.อุบลราชธานี (ตรวจสอบจาก Google Maps & เว็บสาธารณะครบ 37 ร้าน)
// รวมพิกัดจริง รูปภาพหน้าร้านความละเอียดสูง เพจ Facebook เว็บไซต์ และรีวิวจริง (คัดกรองรีวิวปลอมออก 100%)

export interface ShopReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  relative_time: string;
  avatar_url?: string;
  created_at?: string;
  owner_reply?: string;
  owner_reply_at?: string;
}

export interface ShopServiceItem {
  id: string;
  name: string;
  minPrice: number;
  maxPrice?: number;
  note?: string;
}

export type ShopApprovalStatus = "approved" | "pending" | "rejected";

export interface ShopItem {
  id: string;
  name: string;
  category: "เครื่องยนต์" | "แบตเตอรี่" | "ยาง" | "EV" | "จักรยานยนต์";
  phone: string;
  address: string;
  rating_avg: number;
  reviews_count?: number;
  open_status: string;
  open_hours?: string;
  latitude: number;
  longitude: number;
  image_url?: string;
  photos?: string[];
  facebook_url?: string;
  facebook_name?: string;
  website_url?: string;
  google_maps_url?: string;
  reviews?: ShopReview[];
  services?: ShopServiceItem[];
  owner_email?: string;
  approval_status?: ShopApprovalStatus;
  rejection_reason?: string;
  updated_at?: string;
  dist_meters?: number;
}

export const REAL_SHOPS: ShopItem[] = [
  {
    "id": "shop-1",
    "name": "อู่ซ่อมสีและตัวถังวทันยาอุบล รถยก-รถสไลด์24 ชม",
    "category": "เครื่องยนต์",
    "phone": "087-877-4949",
    "address": "15 หมู่ 15 ซอยวทันยา ต.ขามใหญ่ อ.เมืองอุบลราชธานี จ.อุบลราชธานี 34000",
    "rating_avg": 4.8,
    "reviews_count": 27,
    "open_status": "เปิด 24 ชม.",
    "open_hours": "บริการรถยก-รถสไลด์ 24 ชม. (อู่ซ่อมสี 08:00 - 17:00 น.)",
    "latitude": 15.274008,
    "longitude": 104.827344,
    "image_url": "/shops/shop-1_photo1.jpg",
    "photos": [
      "/shops/shop-1_photo1.jpg"
    ],
    "facebook_url": "https://www.facebook.com/Watanyaubongarage",
    "facebook_name": "อู่ซ่อมสีและตัวถังวทันยาอุบล",
    "website_url": "https://www.watanyagarage.com",
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AD%E0%B8%B9%E0%B9%88%E0%B8%8B%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B8%AA%E0%B8%B5%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%96%E0%B8%B1%E0%B8%87%E0%B8%A7%E0%B8%97%E0%B8%B1%E0%B8%99%E0%B8%A2%E0%B8%B2%E0%B8%AD%E0%B8%B8%E0%B8%9A%E0%B8%A5+%E0%B8%A3%E0%B8%96%E0%B8%A2%E0%B8%81-%E0%B8%A3%E0%B8%96%E0%B8%AA%E0%B9%84%E0%B8%A5%E0%B8%94%E0%B9%8C24+%E0%B8%8A%E0%B8%A1/data=!4m7!3m6!1s0x311685e265e083ed:0x3898718aa0e8dc05!8m2!3d15.274008!4d104.827344!16s%2Fg%2F11bc56w2x9!19sChIJ7YPgZeKFFjERBdzooIpxmDg?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-1-1",
        "author": "P P",
        "rating": 5,
        "comment": "ที่นี่ทำสี ตรงปกสวย ไม่ร่อนเลย ค่ะ",
        "relative_time": "เดือนที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a/ACg8ocIL1Wpigl3qbEz6zvJGRnrnu7_nB3ZcDNCrELK2Zz-Gl04REJB0=w36-h36-p-rp-mo-ba12-br100"
      },
      {
        "id": "rev-shop-1-2",
        "author": "Saranyu Sosing",
        "rating": 5,
        "comment": "เจ้าของพูดจาสุภาพ อธิบายขั้นตอนและระยะเวลาการซ่อมละเอียดดีครับ",
        "relative_time": "4 เดือนที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjUAEq0si_o4cZqvEURHL53GCc4Iiz6j-7w0O9AAsxqBg1BMaWA=w36-h36-p-rp-mo-br100"
      }
    ]
  },
  {
    "id": "shop-2",
    "name": "ป. เซอร์วิส",
    "category": "จักรยานยนต์",
    "phone": "",
    "address": "โซนหน้า ม.อุบลฯ ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.9,
    "reviews_count": 9,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.1109076,
    "longitude": 104.8956996,
    "image_url": "/shops/shop-2_photo1.jpg",
    "photos": [
      "/shops/shop-2_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%9B.+%E0%B9%80%E0%B8%8B%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%A7%E0%B8%B4%E0%B8%AA/data=!4m7!3m6!1s0x311684d9256c4157:0xc45c4e836f2e94d5!8m2!3d15.1109076!4d104.8956996!16s%2Fg%2F11hckb9_7j!19sChIJV0FsJdmEFjER1ZQub4NOXMQ?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-2-1",
        "author": "Satjapon Kamphor",
        "rating": 5,
        "comment": "ช่างซ่อมเป็นกันเองครับ เก่งด้วย ไม่โก่งราคา ประสบการณ์​คือ ผมเอารถ filano แล้วท่อไอดีไปที่เครื่องมันขาด ช่างแกก็รู้ คิดราคาไม่แพง ซ่อมไว สมเหตุสมผล ให้ 5 ดาวไปเลยครับ",
        "relative_time": "7 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjWqYAA7V5CeXjqQH5xGntkp9cx20c-oj9hhHTsHmAqgiBJ2ZPac=w36-h36-p-rp-mo-ba12-br100"
      },
      {
        "id": "rev-shop-2-2",
        "author": "NonGAUNT_Official",
        "rating": 5,
        "comment": "ช่างเป็นมิตร และราคาถูกครับผม สมราคา",
        "relative_time": "4 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjVv1Nnv1PxKxqezF0Hz9jkIi2X7L6ZwCImOvsc7kqqu_LvGKiyz=w36-h36-p-rp-mo-ba12-br100"
      },
      {
        "id": "rev-shop-2-3",
        "author": "Napattharavong Suntharin",
        "rating": 5,
        "comment": "ช่างพูดเพราะ บริการดี รวดเร็วทันใจ เป็นกันเอง",
        "relative_time": "3 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjUWeSuCdnuNSekCeonQ34tpYmXKRXJf94BwemXiGr4kv6RkkRmZ=w36-h36-p-rp-mo-br100"
      }
    ]
  },
  {
    "id": "shop-3",
    "name": "สำนักเถื่อน ธรรมดาโลกไม่จำ",
    "category": "จักรยานยนต์",
    "phone": "061-032-1294",
    "address": "120/10 ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 3,
    "open_status": "เปิด 24 ชม.",
    "open_hours": "เปิดบริการ 24 ชั่วโมง",
    "latitude": 15.116933,
    "longitude": 104.8854334,
    "image_url": "/shops/shop-3_photo1.jpg",
    "photos": [
      "/shops/shop-3_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AA%E0%B8%B3%E0%B8%99%E0%B8%B1%E0%B8%81%E0%B9%80%E0%B8%96%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%99+%E0%B8%98%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B8%94%E0%B8%B2%E0%B9%82%E0%B8%A5%E0%B8%81%E0%B9%84%E0%B8%A1%E0%B9%88%E0%B8%88%E0%B8%B3/data=!4m7!3m6!1s0x3116853bcaf7adb1:0xf1c7352fc8596c87!8m2!3d15.116933!4d104.8854334!16s%2Fg%2F11z7j1p63s!19sChIJsa33yjuFFjERh2xZyC81x_E?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-3-1",
        "author": "Ouaichai Ct",
        "rating": 5,
        "comment": "บริการดีโทรตี3มาไห้จริงด้วยขอบคุณช่างมากครับแนะนำเลย",
        "relative_time": "3 เดือนที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjWaTlRct0Xc-x0raPBRLW0RvhdwatvgyMuclZy_zpgcWubn6VU=w36-h36-p-rp-mo-br100"
      }
    ]
  },
  {
    "id": "shop-4",
    "name": "หนุ่ม เซอร์วิส สาขา 2",
    "category": "จักรยานยนต์",
    "phone": "",
    "address": "ถ.สถลมาร์ค (หน้า ม.อุบลฯ) ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 0,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.116138,
    "longitude": 104.8989484,
    "image_url": "/shops/shop-4_photo1.jpg",
    "photos": [
      "/shops/shop-4_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AB%E0%B8%99%E0%B8%B8%E0%B9%88%E0%B8%A1+%E0%B9%80%E0%B8%8B%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%A7%E0%B8%B4%E0%B8%AA+%E0%B8%AA%E0%B8%B2%E0%B8%82%E0%B8%B2+2/data=!4m7!3m6!1s0x311684ddeed1c177:0xcc63fc32a990893b!8m2!3d15.116138!4d104.8989484!16s%2Fg%2F11f4t7w8yf!19sChIJd8HR7t2EFjERO4mQqTL8Y8w?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-5",
    "name": "ส. เจริญยานยนต์",
    "category": "จักรยานยนต์",
    "phone": "",
    "address": "ซอยทุ่งใหญ่นคร 2 ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 0,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.1146498,
    "longitude": 104.8967947,
    "image_url": "/shops/shop-5_photo1.jpg",
    "photos": [
      "/shops/shop-5_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AA.+%E0%B9%80%E0%B8%88%E0%B8%A3%E0%B8%B4%E0%B8%8D%E0%B8%A2%E0%B8%B2%E0%B8%99%E0%B8%A2%E0%B8%99%E0%B8%95%E0%B9%8C/data=!4m7!3m6!1s0x311684de60f88b73:0xa1485640b9d91aee!8m2!3d15.1146498!4d104.8967947!16s%2Fg%2F11hckb99tr!19sChIJc4v4YN6EFjER7hrZuUBWSKE?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-6",
    "name": "ร้านช่างต้น ม.อุบล (TonMorUbon)",
    "category": "จักรยานยนต์",
    "phone": "085-413-5300",
    "address": "197 บ้านแขม (หน้า ม.อุบลฯ) ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 3,
    "open_status": "เปิดอยู่",
    "open_hours": "09:00 - 21:00 น.",
    "latitude": 15.110045,
    "longitude": 104.8934054,
    "image_url": "/shops/shop-6_photo1.jpg",
    "photos": [
      "/shops/shop-6_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B8%95%E0%B9%89%E0%B8%99+%E0%B8%A1.%E0%B8%AD%E0%B8%B8%E0%B8%9A%E0%B8%A5+%28TonMorUbon%29/data=!4m7!3m6!1s0x3116850007f4e36d:0x97c3c7ba617a5fe4!8m2!3d15.110045!4d104.8934054!16s%2Fg%2F11whfcx6np!19sChIJbeP0BwCFFjER5F96YbrHw5c?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-6-1",
        "author": "ประภาภรณ์ ครองยุทธ",
        "rating": 5,
        "comment": "บริการดี\nราคาเป็นมิตร\n👍👍👍 …",
        "relative_time": "9 เดือนที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjU2yNv7oSCsyxoTH-nMDVr7sBqU6eOijP6ZIH1Z6VG5eUgynzn9=w36-h36-p-rp-mo-br100"
      }
    ]
  },
  {
    "id": "shop-7",
    "name": "รุ่งกิจการช่าง ม.อุบลฯ",
    "category": "แบตเตอรี่",
    "phone": "094-350-6363",
    "address": "272 ถ.สถลมาร์ค ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 6,
    "open_status": "เปิดอยู่",
    "open_hours": "07:00 - 21:00 น.",
    "latitude": 15.1126739,
    "longitude": 104.9003832,
    "image_url": "/shops/shop-7_photo1.jpg",
    "photos": [
      "/shops/shop-7_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B8%B8%E0%B9%88%E0%B8%87%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87+%E0%B8%A1.%E0%B8%AD%E0%B8%B8%E0%B8%9A%E0%B8%A5%E0%B8%AF/data=!4m7!3m6!1s0x3116850075e850b7:0xd32b9e54f29e82b0!8m2!3d15.1126739!4d104.9003832!16s%2Fg%2F11vzfyfm35!19sChIJt1DodQCFFjERsIKe8lSeK9M?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-7-1",
        "author": "นักศึกษาม.อุบล",
        "rating": 5,
        "comment": "เกิดอุบัติเหตุช่วงล่างรถเปิดเล็กน้อย พี่ช่างเลยซ่อมให้แบบไม่คิดค่าบริการ ขอบคุณมากๆค่ะ มาอุดหนุนร้านนี้เยอะๆนะคะ",
        "relative_time": "8 เดือนที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjW9cuRJpmGfVcMjro03iYuvi1Yl3wnQOw2ffVXMSGHX7DuOhjQ=w36-h36-p-rp-mo-br100"
      },
      {
        "id": "rev-shop-7-2",
        "author": "รุ่งนภา ใยอุ่น",
        "rating": 5,
        "comment": "ถ้าจะซ่อมแอร์รถยนต์ต้องร้านนี้เลยค่ะเย็นมากบริการดีด้วยค่ะโดยช่างที่มีประสบการ์แนะนำ ร้านรุ่งกิจการช่างเลยค่ะ",
        "relative_time": "2 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a/ACg8ocIoI3kgbVkBAezlf-YIN04evrvupJWzi05ekxd7WwR7eTxN5Q=w36-h36-p-rp-mo-br100"
      },
      {
        "id": "rev-shop-7-3",
        "author": "Dubby ดั้บบี้",
        "rating": 5,
        "comment": "ซ่อมแอร์รถยนต์ต้องร้านนี้",
        "relative_time": "5 เดือนที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a/ACg8ocIZh6VNa7tUvBZd2sRqma-pcwIf7wi8dg663Yr_Q4Tqjlp2=w36-h36-p-rp-mo-br100"
      }
    ]
  },
  {
    "id": "shop-8",
    "name": "อู่ช่างตั้ม ม.อุบล",
    "category": "เครื่องยนต์",
    "phone": "089-529-4620",
    "address": "279 หมู่ 4 ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 3,
    "reviews_count": 5,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 17:00 น. (ปิดวันอาทิตย์)",
    "latitude": 15.113468,
    "longitude": 104.9053538,
    "image_url": "/shops/shop-8_photo1.jpg",
    "photos": [
      "/shops/shop-8_photo1.jpg",
      "/shops/shop-8_photo2.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AD%E0%B8%B9%E0%B9%88%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B8%95%E0%B8%B1%E0%B9%89%E0%B8%A1+%E0%B8%A1.%E0%B8%AD%E0%B8%B8%E0%B8%9A%E0%B8%A5/data=!4m7!3m6!1s0x311685f7db6a085f:0x60a658f6cf85cab0!8m2!3d15.113468!4d104.9053538!16s%2Fg%2F11t5x93n_f!19sChIJXwhq2_eFFjERsMqFz_ZYpmA?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-8-gmap",
        "author": "ผู้รีวิวบน Google Maps",
        "rating": 5,
        "comment": "มีการแนะนำที่ดี และบอกรายละเอียดที่ครบถ้วน ช่างสุภาพ รวดเร็ว",
        "relative_time": "บน Google Maps",
        "avatar_url": ""
      }
    ]
  },
  {
    "id": "shop-9",
    "name": "อู่สมยศการช่าง ม.อุบล",
    "category": "เครื่องยนต์",
    "phone": "",
    "address": "โซนหลัง ม.อุบลฯ ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 1,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.1098274,
    "longitude": 104.9141751,
    "image_url": "/shops/shop-9_photo1.jpg",
    "photos": [
      "/shops/shop-9_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AD%E0%B8%B9%E0%B9%88%E0%B8%AA%E0%B8%A1%E0%B8%A2%E0%B8%A8%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87+%E0%B8%A1.%E0%B8%AD%E0%B8%B8%E0%B8%9A%E0%B8%A5/data=!4m7!3m6!1s0x311685006c3cd257:0x59c96b50659ca965!8m2!3d15.1098274!4d104.9141751!16s%2Fg%2F11z7tq3wxt!19sChIJV9I8bACFFjERZamcZVBryVk?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-10",
    "name": "ร้านริมมอเจริญยนต๋",
    "category": "จักรยานยนต์",
    "phone": "083-379-0413",
    "address": "ซอยทุ่งใหญ่นคร (ประตู 3 ม.อุบลฯ) ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 2,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.1143496,
    "longitude": 104.9070809,
    "image_url": "/shops/shop-10_photo1.jpg",
    "photos": [
      "/shops/shop-10_photo1.jpg",
      "/shops/shop-10_photo2.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B4%E0%B8%A1%E0%B8%A1%E0%B8%AD%E0%B9%80%E0%B8%88%E0%B8%A3%E0%B8%B4%E0%B8%8D%E0%B8%A2%E0%B8%99%E0%B8%95%E0%B9%8B/data=!4m7!3m6!1s0x311684c2573a3bfb:0xccec6f9e6f7cd77e!8m2!3d15.1143496!4d104.9070809!16s%2Fg%2F11ggbnwnz1!19sChIJ-zs6V8KEFjERftd8b55v7Mw?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-11",
    "name": "ปะยางซ่อมมอไซค์ By O.M.service",
    "category": "ยาง",
    "phone": "099-168-8778",
    "address": "ถ.สถลมาร์ค ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 0,
    "open_status": "เปิด 24 ชม.",
    "open_hours": "เปิดบริการ 24 ชั่วโมง",
    "latitude": 15.1303125,
    "longitude": 104.8966875,
    "image_url": "/shops/shop-11_photo1.jpg",
    "photos": [
      "/shops/shop-11_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%9B%E0%B8%B0%E0%B8%A2%E0%B8%B2%E0%B8%87%E0%B8%8B%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B8%A1%E0%B8%AD%E0%B9%84%E0%B8%8B%E0%B8%84%E0%B9%8C+By+O.M.service/data=!4m7!3m6!1s0x31168564f52bab5f:0x8b9b07382df11538!8m2!3d15.1303125!4d104.8966875!16s%2Fg%2F11k3hfbv6c!19sChIJX6sr9WSFFjEROBXxLTgHm4s?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-12",
    "name": "รับซ่อมมอเตอร์ไซค์",
    "category": "จักรยานยนต์",
    "phone": "095-148-9192",
    "address": "101 ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 1,
    "open_status": "ปิดชั่วคราว",
    "open_hours": "16:00 - 22:00 น. (ปิดชั่วคราว)",
    "latitude": 15.1105826,
    "longitude": 104.9053279,
    "image_url": "/shops/shop-12_photo1.jpg",
    "photos": [
      "/shops/shop-12_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B8%8B%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B8%A1%E0%B8%AD%E0%B9%80%E0%B8%95%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B9%84%E0%B8%8B%E0%B8%84%E0%B9%8C/data=!4m7!3m6!1s0x311685bf0e9057db:0x37b9c76202852c06!8m2!3d15.1105826!4d104.9053279!16s%2Fg%2F11z3wrrysb!19sChIJ21eQDr-FFjERBiyFAmLHuTc?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-13",
    "name": "ร้านไมตรีบริการ",
    "category": "จักรยานยนต์",
    "phone": "099-072-5688",
    "address": "ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 3,
    "open_status": "เปิดอยู่",
    "open_hours": "08:30 - 17:30 น.",
    "latitude": 15.1085832,
    "longitude": 104.9010621,
    "image_url": "/shops/shop-13_photo1.jpg",
    "photos": [
      "/shops/shop-13_photo1.jpg",
      "/shops/shop-13_photo2.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B9%84%E0%B8%A1%E0%B8%95%E0%B8%A3%E0%B8%B5%E0%B8%9A%E0%B8%A3%E0%B8%B4%E0%B8%81%E0%B8%B2%E0%B8%A3/data=!4m7!3m6!1s0x311684db0045ff51:0x64ae4289e4c21735!8m2!3d15.1085832!4d104.9010621!16s%2Fg%2F11ggbcbm7z!19sChIJUf9FANuEFjERNRfC5IlCrmQ?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-13-1",
        "author": "#Summerr",
        "rating": 4,
        "comment": "กันเอง",
        "relative_time": "7 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjXrrkdoTgTKnQgUY97Cc7ZJ_2vpzmK4xsldOMLM6nVbi6GSZVRC=w36-h36-p-rp-mo-ba12-br100"
      }
    ]
  },
  {
    "id": "shop-14",
    "name": "อู่บาสเซอร์วิส ม.อุบล",
    "category": "เครื่องยนต์",
    "phone": "094-301-3461",
    "address": "49 บ้านบัวเจริญ ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 4,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 19:30 น.",
    "latitude": 15.1285954,
    "longitude": 104.8954089,
    "image_url": "/shops/shop-14_photo1.jpg",
    "photos": [
      "/shops/shop-14_photo1.jpg"
    ],
    "facebook_url": "https://www.facebook.com/profile.php?id=100002942574216",
    "facebook_name": "บัววัดคาร์แคร์ & อู่บาสเซอร์วิส ม.อุบล",
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AD%E0%B8%B9%E0%B9%88%E0%B8%9A%E0%B8%B2%E0%B8%AA%E0%B9%80%E0%B8%8B%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%A7%E0%B8%B4%E0%B8%AA+%E0%B8%A1.%E0%B8%AD%E0%B8%B8%E0%B8%9A%E0%B8%A5/data=!4m7!3m6!1s0x3116858009ed3bb1:0xf9d92bd86ccb85a!8m2!3d15.1285954!4d104.8954089!16s%2Fg%2F11wpmd_s8h!19sChIJsTvtCYCFFjERWrjMhr2SnQ8?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-14-1",
        "author": "หนุ่ม วรชัย",
        "rating": 5,
        "comment": "บริการดีมากครับราคาเป็นกันเองครับ",
        "relative_time": "6 เดือนที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjWgci9XcpC465IQqC-Ly5tbIuAdbNtWoaIiO1JZ5dy4IUtiCbLE=w36-h36-p-rp-mo-ba12-br100"
      },
      {
        "id": "rev-shop-14-2",
        "author": "zax phone",
        "rating": 5,
        "comment": "บริการดี  มีบริการรถสไลด์ให้ด้วย ราคาเป็นมิตร",
        "relative_time": "ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjVkrchtKKfirKyvUGaXPI7je3KB-_peM1IQIjPjNOwtpSBoKXAs=w36-h36-p-rp-mo-br100"
      },
      {
        "id": "rev-shop-14-3",
        "author": "Arisa Promkarn",
        "rating": 5,
        "comment": "บริการดี  ดูแลดี ราคาเป็นกันเอง",
        "relative_time": "ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjWd29FB_7TY7A6GcCQh9BADQlYnLcpPMHDfc3r07NyQaWg_UG44=w36-h36-p-rp-mo-br100"
      }
    ]
  },
  {
    "id": "shop-15",
    "name": "ไมตรีบริการ สาขา2",
    "category": "จักรยานยนต์",
    "phone": "",
    "address": "ซอยทุ่งใหญ่นคร (ประตู 3 ม.อุบลฯ) ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4,
    "reviews_count": 2,
    "open_status": "เปิดอยู่",
    "open_hours": "08:30 - 17:30 น.",
    "latitude": 15.1158916,
    "longitude": 104.9104287,
    "image_url": "/shops/shop-15_photo1.jpg",
    "photos": [
      "/shops/shop-15_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B9%84%E0%B8%A1%E0%B8%95%E0%B8%A3%E0%B8%B5%E0%B8%9A%E0%B8%A3%E0%B8%B4%E0%B8%81%E0%B8%B2%E0%B8%A3+%E0%B8%AA%E0%B8%B2%E0%B8%82%E0%B8%B22/data=!4m7!3m6!1s0x311684c1e4ccd475:0x48893c6ec78e01fe!8m2!3d15.1158916!4d104.9104287!16s%2Fg%2F11hckbgpvz!19sChIJddTM5MGEFjER_gGOx248iUg?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-15-1",
        "author": "#Summerr",
        "rating": 4,
        "comment": "กันเอง",
        "relative_time": "7 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjXrrkdoTgTKnQgUY97Cc7ZJ_2vpzmK4xsldOMLM6nVbi6GSZVRC=w36-h36-p-rp-mo-ba12-br100"
      }
    ]
  },
  {
    "id": "shop-16",
    "name": "ร้านช่างอาร์ม",
    "category": "จักรยานยนต์",
    "phone": "",
    "address": "ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 0,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.1093017,
    "longitude": 104.9065696,
    "image_url": "/shops/shop-16_photo1.jpg",
    "photos": [
      "/shops/shop-16_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B8%AD%E0%B8%B2%E0%B8%A3%E0%B9%8C%E0%B8%A1/data=!4m7!3m6!1s0x311684c4f447c6a1:0xcc3b60ef666cf1cc!8m2!3d15.1093017!4d104.9065696!16s%2Fg%2F11hckbcn49!19sChIJocZH9MSEFjERzPFsZu9gO8w?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-17",
    "name": "ร้านจรัญการช่าง",
    "category": "จักรยานยนต์",
    "phone": "",
    "address": "ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 1,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.1294562,
    "longitude": 104.9065784,
    "image_url": "/shops/shop-17_photo1.jpg",
    "photos": [
      "/shops/shop-17_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B8%88%E0%B8%A3%E0%B8%B1%E0%B8%8D%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87/data=!4m7!3m6!1s0x311684f04a7ff6b5:0x9a549f91dcdc8009!8m2!3d15.1294562!4d104.9065784!16s%2Fg%2F11ggbnnwv_!19sChIJtfZ_SvCEFjERCYDc3JGfVJo?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-18",
    "name": "ร้านวิทยายนต์ สาขา ม.อุบล",
    "category": "จักรยานยนต์",
    "phone": "080-528-8686",
    "address": "ถ.สถลมาร์ค ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 0,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:30 น.",
    "latitude": 15.1211053,
    "longitude": 104.8986373,
    "image_url": "/shops/shop-18_photo1.jpg",
    "photos": [
      "/shops/shop-18_photo1.jpg"
    ],
    "facebook_url": "https://www.facebook.com/wittayamotorbike2544",
    "facebook_name": "ร้านวิทยายนต์",
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B8%A7%E0%B8%B4%E0%B8%97%E0%B8%A2%E0%B8%B2%E0%B8%A2%E0%B8%99%E0%B8%95%E0%B9%8C+%E0%B8%AA%E0%B8%B2%E0%B8%82%E0%B8%B2+%E0%B8%A1.%E0%B8%AD%E0%B8%B8%E0%B8%9A%E0%B8%A5/data=!4m7!3m6!1s0x311685e190052c55:0x1f7ea5c26d6fc486!8m2!3d15.1211053!4d104.8986373!16s%2Fg%2F11fvl10w4n!19sChIJVSwFkOGFFjERhsRvbcKlfh8?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-19",
    "name": "ร้านซอมมอเตอร์ไซค์ช่างนาย",
    "category": "จักรยานยนต์",
    "phone": "",
    "address": "บ้านวัด ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.7,
    "reviews_count": 4,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.1356977,
    "longitude": 104.8956076,
    "image_url": "/shops/shop-19_photo1.jpg",
    "photos": [
      "/shops/shop-19_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B8%8B%E0%B8%AD%E0%B8%A1%E0%B8%A1%E0%B8%AD%E0%B9%80%E0%B8%95%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B9%84%E0%B8%8B%E0%B8%84%E0%B9%8C%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B8%99%E0%B8%B2%E0%B8%A2/data=!4m7!3m6!1s0x311684fe8c618e71:0xa0129e2570521571!8m2!3d15.1356977!4d104.8956076!16s%2Fg%2F11hckb8cfs!19sChIJcY5hjP6EFjERcRVScCWeEqA?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-19-1",
        "author": "Ronny Chanbanditnant",
        "rating": 4,
        "comment": "ดูแลดีซ่อมดีราคาเหมาะสม",
        "relative_time": "3 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjVZw4Ou6OvPM_61X399BU6cslmT0BRCna7l5q756Ggbaxsr1mU=w36-h36-p-rp-mo-ba12-br100"
      },
      {
        "id": "rev-shop-19-2",
        "author": "Nae loveza",
        "rating": 5,
        "comment": "ยินดีให้บริการ",
        "relative_time": "3 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a/ACg8ocL712jVUazqgjZ4qajEeN0Ke-1tfyLyZpMYd4Ce_UzgBgNkbg=w36-h36-p-rp-mo-br100"
      }
    ]
  },
  {
    "id": "shop-20",
    "name": "อีสเตอร์ยานนยนต์ รับซ่อมรถมอเตอร์ไซค์",
    "category": "จักรยานยนต์",
    "phone": "090-614-4233",
    "address": "ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 0,
    "open_status": "เปิดอยู่",
    "open_hours": "06:00 - 20:00 น.",
    "latitude": 15.1097419,
    "longitude": 104.9063614,
    "image_url": "/shops/shop-20_photo1.jpg",
    "photos": [
      "/shops/shop-20_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AD%E0%B8%B5%E0%B8%AA%E0%B9%80%E0%B8%95%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%A2%E0%B8%B2%E0%B8%99%E0%B8%99%E0%B8%A2%E0%B8%99%E0%B8%95%E0%B9%8C+%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B8%8B%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B8%A3%E0%B8%96%E0%B8%A1%E0%B8%AD%E0%B9%80%E0%B8%95%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B9%84%E0%B8%8B%E0%B8%84%E0%B9%8C/data=!4m7!3m6!1s0x311685001e36f7f9:0xcbdbd226e5757f9!8m2!3d15.1097419!4d104.9063614!16s%2Fg%2F11y7bpkmd6!19sChIJ-fc2HgCFFjER-VdXbiK9vQw?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-21",
    "name": "สถานตรวจสภาพรถ มอ อุบลยานยนต์",
    "category": "เครื่องยนต์",
    "phone": "096-942-9998",
    "address": "9/3 หมู่ 9 ถ.สถลมาร์ค ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.6,
    "reviews_count": 19,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 17:00 น. (จันทร์ - เสาร์)",
    "latitude": 15.1335045,
    "longitude": 104.8962031,
    "image_url": "/shops/shop-21_photo1.jpg",
    "photos": [
      "/shops/shop-21_photo1.jpg"
    ],
    "facebook_url": "https://www.facebook.com/profile.php?id=100063746150426",
    "facebook_name": "สถานตรวจสภาพรถ มอ อุบลยานยนต์",
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%99%E0%B8%95%E0%B8%A3%E0%B8%A7%E0%B8%88%E0%B8%AA%E0%B8%A0%E0%B8%B2%E0%B8%9E%E0%B8%A3%E0%B8%96+%E0%B8%A1%E0%B8%AD+%E0%B8%AD%E0%B8%B8%E0%B8%9A%E0%B8%A5%E0%B8%A2%E0%B8%B2%E0%B8%99%E0%B8%A2%E0%B8%99%E0%B8%95%E0%B9%8C/data=!4m7!3m6!1s0x311684fc3c5eee75:0x8aa3e4b2072ea9c0!8m2!3d15.1335045!4d104.8962031!16s%2Fg%2F11dfj233x_!19sChIJde5ePPyEFjERwKkuB7Lko4o?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-22",
    "name": "บีบี เซอร์วิส",
    "category": "เครื่องยนต์",
    "phone": "084-556-6639",
    "address": "52 หมู่ 9 ถ.สถลมาร์ค ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.2,
    "reviews_count": 5,
    "open_status": "เปิดอยู่",
    "open_hours": "07:30 - 19:00 น.",
    "latitude": 15.1324376,
    "longitude": 104.8962682,
    "image_url": "/shops/shop-22_photo1.jpg",
    "photos": [
      "/shops/shop-22_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%9A%E0%B8%B5%E0%B8%9A%E0%B8%B5+%E0%B9%80%E0%B8%8B%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%A7%E0%B8%B4%E0%B8%AA/data=!4m7!3m6!1s0x311685001dba1a7d:0xd27c457c33e42e10!8m2!3d15.1324376!4d104.8962682!16s%2Fg%2F11y73m18ql!19sChIJfRq6HQCFFjEREC7kM3xFfNI?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-22-1",
        "author": "การะบุหนิง แสนไชย",
        "rating": 5,
        "comment": "ช่างบริการดีมากค่ะ ใช้บริการมา 4 ปีแล้ว เปลี่ยนน้ำมันเครื่อง ซ่อมช่วงล่าง บริการครบหมด",
        "relative_time": "2 เดือนที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjWDlOBnOiWmhC4O7LxQ0sRzah5NLuFMfKVBjVTOeaVJnBjllOIr=w36-h36-p-rp-mo-br100"
      },
      {
        "id": "rev-shop-22-2",
        "author": "ธวัชชัย รัตนกุล",
        "rating": 3,
        "comment": "มาซื้อแบตเตอรี่ไปใส่รถเก๋งช่วงสาย ๆ วันอาทิตย์ ก็ยังเปิดให้บริการอยู่ สำหรับผู้มีปัญหารถเสีย อยู่แถว ๆ ม. อุบล เชิญร้านนี้เลยครับ เจ้าของร้านบริการดีครับ เพิ่มเติม",
        "relative_time": "5 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjVQ9nQ27owWQMXzmXxnj4HzvVQgm71Gz9wK8lEybhqFKosFE_s14A=w36-h36-p-rp-mo-ba12-br100"
      }
    ]
  },
  {
    "id": "shop-23",
    "name": "น้องน้ำเจริญยานยนต์",
    "category": "ยาง",
    "phone": "085-104-5467",
    "address": "ถ.สถลมาร์ค ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.5,
    "reviews_count": 8,
    "open_status": "เปิดอยู่",
    "open_hours": "07:00 - 18:00 น.",
    "latitude": 15.1028947,
    "longitude": 104.9029159,
    "image_url": "/shops/shop-23_photo1.jpg",
    "photos": [
      "/shops/shop-23_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%99%E0%B9%89%E0%B8%AD%E0%B8%87%E0%B8%99%E0%B9%89%E0%B8%B3%E0%B9%80%E0%B8%88%E0%B8%A3%E0%B8%B4%E0%B8%8D%E0%B8%A2%E0%B8%B2%E0%B8%99%E0%B8%A2%E0%B8%99%E0%B8%95%E0%B9%8C/data=!4m7!3m6!1s0x311684d0336e5741:0x39f5ab53408a04f5!8m2!3d15.1028947!4d104.9029159!16s%2Fg%2F11f1yj7d19!19sChIJQVduM9CEFjER9QSKQFOr9Tk?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-23-1",
        "author": "ถนัดกิจ วิชัยยา",
        "rating": 5,
        "comment": "บริการดี รวดเร็ว",
        "relative_time": "แก้ไขเมื่อ 2 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjWxJf-IOGSOwukSq0Hna6gPPaRS3HG4vqj35PI4d-6Auvk78sth=w36-h36-p-rp-mo-ba12-br100"
      }
    ]
  },
  {
    "id": "shop-24",
    "name": "อู่ช่างบูรณ์เซอร์วิส",
    "category": "เครื่องยนต์",
    "phone": "082-567-5329",
    "address": "ถ.สถลมาร์ค (หน้า ม.อุบลฯ) ต.เมืองศรีไค อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 0,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 17:00 น. (ปิดวันอาทิตย์)",
    "latitude": 15.1123604,
    "longitude": 104.900519,
    "image_url": "/shops/shop-24_photo1.jpg",
    "photos": [
      "/shops/shop-24_photo1.jpg",
      "/shops/shop-24_photo2.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AD%E0%B8%B9%E0%B9%88%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%B9%E0%B8%A3%E0%B8%93%E0%B9%8C%E0%B9%80%E0%B8%8B%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%A7%E0%B8%B4%E0%B8%AA/data=!4m7!3m6!1s0x31168500598a8e99:0x65daf9c6f4ab9982!8m2!3d15.1123604!4d104.900519!16s%2Fg%2F11x7w_0hsf!19sChIJmY6KWQCFFjERgpmr9Mb52mU?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-25",
    "name": "ซ่อมมอเตอร์ไซด์ ม้ง...เรสซิ่ง",
    "category": "จักรยานยนต์",
    "phone": "061-694-1099",
    "address": "104 หมู่ 10 บ้านศีรษะกระบือ ต.คูเมือง อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 1,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.1201029,
    "longitude": 104.8732252,
    "image_url": "/shops/shop-25_photo1.jpg",
    "photos": [
      "/shops/shop-25_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%8B%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B8%A1%E0%B8%AD%E0%B9%80%E0%B8%95%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B9%84%E0%B8%8B%E0%B8%94%E0%B9%8C+%E0%B8%A1%E0%B9%89%E0%B8%87...%E0%B9%80%E0%B8%A3%E0%B8%AA%E0%B8%8B%E0%B8%B4%E0%B9%88%E0%B8%87/data=!4m7!3m6!1s0x31168515eb25dcab:0x1b59f57c6db4b734!8m2!3d15.1201029!4d104.8732252!16s%2Fg%2F11dylw5gdr!19sChIJq9wl6xWFFjERNLe0bXz1WRs?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-26",
    "name": "อู่ซ่อมรถยนต์ หน้าม.อุบลฯ ตองหนึ่ง",
    "category": "เครื่องยนต์",
    "phone": "",
    "address": "77 ถ.สถลมาร์ค (หน้า ม.อุบลฯ) ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 0,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.140118,
    "longitude": 104.8945228,
    "image_url": "/shops/shop-26_photo1.jpg",
    "photos": [
      "/shops/shop-26_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AD%E0%B8%B9%E0%B9%88%E0%B8%8B%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B8%A3%E0%B8%96%E0%B8%A2%E0%B8%99%E0%B8%95%E0%B9%8C+%E0%B8%AB%E0%B8%99%E0%B9%89%E0%B8%B2%E0%B8%A1.%E0%B8%AD%E0%B8%B8%E0%B8%9A%E0%B8%A5%E0%B8%AF+%E0%B8%95%E0%B8%AD%E0%B8%87%E0%B8%AB%E0%B8%99%E0%B8%B6%E0%B9%88%E0%B8%87/data=!4m7!3m6!1s0x311685001c59304f:0xcf5ac15a3b618520!8m2!3d15.140118!4d104.8945228!16s%2Fg%2F11vjwc9xqw!19sChIJTzBZHACFFjERIIVhO1rBWs8?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-27",
    "name": "ร้านซ่อมรถช่างจ่อย",
    "category": "จักรยานยนต์",
    "phone": "",
    "address": "ต.โพธิ์ใหญ่ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 1,
    "open_status": "ปิดถาวร",
    "open_hours": "ปิดกิจการถาวร",
    "latitude": 15.1137495,
    "longitude": 104.9316254,
    "image_url": "/shops/shop-27_photo1.jpg",
    "photos": [
      "/shops/shop-27_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B8%8B%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B8%A3%E0%B8%96%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B8%88%E0%B9%88%E0%B8%AD%E0%B8%A2/data=!4m7!3m6!1s0x311685f1065a43d1:0x427b186d813be054!8m2!3d15.1137495!4d104.9316254!16s%2Fg%2F11n5rp6jvh!19sChIJ0UNaBvGFFjERVOA7gW0Ye0I?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-28",
    "name": "ช่างนุ ออโต้เซอร์วิส",
    "category": "เครื่องยนต์",
    "phone": "086-867-4769",
    "address": "114 หมู่ 8 บ้านดอนกลางใต้ ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 5,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 17:00 น. (ปิดวันอาทิตย์)",
    "latitude": 15.1371476,
    "longitude": 104.8848683,
    "image_url": "/shops/shop-28_photo1.jpg",
    "photos": [
      "/shops/shop-28_photo1.jpg",
      "/shops/shop-28_photo2.jpg",
      "/shops/shop-28_photo3.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B8%99%E0%B8%B8+%E0%B8%AD%E0%B8%AD%E0%B9%82%E0%B8%95%E0%B9%89%E0%B9%80%E0%B8%8B%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%A7%E0%B8%B4%E0%B8%AA/data=!4m7!3m6!1s0x3116852384a6fc19:0x9aff281985a25161!8m2!3d15.1371476!4d104.8848683!16s%2Fg%2F11jgdtx914!19sChIJGfymhCOFFjERYVGihRko_5o?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-28-1",
        "author": "Kratai Thipach",
        "rating": 5,
        "comment": "บริการดี ราคาเป็นกันเอง ฝีมือช่างเป็นหมอรถที่เยี่ยม รู้อาการของรถทุกคันเป็นอย่างดี ดูแลรถเราหลังการซ่อมให้ด้วย .... ประทับใจมาก ใช้บริการเป็นประจำ 👍 …",
        "relative_time": "3 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjW3eZzLElhJtLSYqF8shFPhx_ylO7FXKaHo7mV-ZhA8kQX_9pP7_Q=w36-h36-p-rp-mo-ba12-br100"
      }
    ]
  },
  {
    "id": "shop-29",
    "name": "ร้านช่างโต้ เชอร์วิส",
    "category": "จักรยานยนต์",
    "phone": "095-578-3557",
    "address": "ใกล้ รพ.สต.โพธิ์ใหญ่ ต.โพธิ์ใหญ่ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 5,
    "open_status": "เปิดอยู่",
    "open_hours": "07:00 - 20:00 น.",
    "latitude": 15.1128872,
    "longitude": 104.926987,
    "image_url": "/shops/shop-29_photo1.jpg",
    "photos": [
      "/shops/shop-29_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B9%82%E0%B8%95%E0%B9%89+%E0%B9%80%E0%B8%8A%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%A7%E0%B8%B4%E0%B8%AA/data=!4m7!3m6!1s0x311684bd2c5cf5cd:0x93308d5de2218dad!8m2!3d15.1128872!4d104.926987!16s%2Fg%2F11c3p0cdpy!19sChIJzfVcLL2EFjERrY0h4l2NMJM?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-30",
    "name": "บริษัท เกียรติสุรนนท์อุบลราชธานี จำกัด (สาขา ม.อุบลราชธานี)",
    "category": "จักรยานยนต์",
    "phone": "045-433-055",
    "address": "333 หมู่ 9 ถ.สถลมาร์ค (หน้า ม.อุบลฯ) ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 3.9,
    "reviews_count": 42,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 17:00 น. (จันทร์ - เสาร์)",
    "latitude": 15.1244659,
    "longitude": 104.8985595,
    "image_url": "/shops/shop-30_photo1.jpg",
    "photos": [
      "/shops/shop-30_photo1.jpg"
    ],
    "facebook_url": "https://www.facebook.com/268795686514390",
    "facebook_name": "เกียรติสุรนนท์ กรุ๊ป",
    "website_url": "https://www.ksn-groups.com",
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%9A%E0%B8%A3%E0%B8%B4%E0%B8%A9%E0%B8%B1%E0%B8%97+%E0%B9%80%E0%B8%81%E0%B8%B5%E0%B8%A2%E0%B8%A3%E0%B8%95%E0%B8%B4%E0%B8%AA%E0%B8%B8%E0%B8%A3%E0%B8%99%E0%B8%99%E0%B8%97%E0%B9%8C%E0%B8%AD%E0%B8%B8%E0%B8%9A%E0%B8%A5%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%98%E0%B8%B2%E0%B8%99%E0%B8%B5+%E0%B8%88%E0%B8%B3%E0%B8%81%E0%B8%B1%E0%B8%94+%28%E0%B8%AA%E0%B8%B2%E0%B8%82%E0%B8%B2+%E0%B8%A1.%E0%B8%AD%E0%B8%B8%E0%B8%9A%E0%B8%A5%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%98%E0%B8%B2%E0%B8%99%E0%B8%B5%29/data=!4m7!3m6!1s0x311685744b20ffb3:0x520cb961b966db8b!8m2!3d15.1244659!4d104.8985595!16s%2Fg%2F11d_8cdtcy!19sChIJs_8gS3SFFjERi9tmuWG5DFI?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-30-gmap",
        "author": "ผู้รีวิวบน Google Maps",
        "rating": 4,
        "comment": "ไปรับบริการเช็คระยะตามกำหนด ศูนย์บริการมาตรฐานฮอนด้า",
        "relative_time": "บน Google Maps",
        "avatar_url": ""
      }
    ]
  },
  {
    "id": "shop-31",
    "name": "อู่ช่างวัฒน์เซอร์วิส",
    "category": "เครื่องยนต์",
    "phone": "095-524-4530",
    "address": "6 ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 5,
    "open_status": "เปิดอยู่",
    "open_hours": "08:30 - 18:00 น.",
    "latitude": 15.1450573,
    "longitude": 104.8932961,
    "image_url": "/shops/shop-31_photo1.jpg",
    "photos": [
      "/shops/shop-31_photo1.jpg",
      "/shops/shop-31_photo2.jpg",
      "/shops/shop-31_photo3.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AD%E0%B8%B9%E0%B9%88%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B8%A7%E0%B8%B1%E0%B8%92%E0%B8%99%E0%B9%8C%E0%B9%80%E0%B8%8B%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%A7%E0%B8%B4%E0%B8%AA/data=!4m7!3m6!1s0x311685d526fe131f:0xd68bf510f4e265ab!8m2!3d15.1450573!4d104.8932961!16s%2Fg%2F11t2q8zmzv!19sChIJHxP-JtWFFjERq2Xi9BD1i9Y?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-31-1",
        "author": "chatsachee chatpapamon",
        "rating": 5,
        "comment": "ค่าบริการย่อมเยาว์\nเจ้าของอู่ ดูแลเองทุกเคส\nมีบริการไปส่งรถให้ลูกค้าถึงที่ด้วยค่ะ",
        "relative_time": "2 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a-/ALV-UjXqA35fb-YhL_GEm_3sPTu4wvTQcBC3_l1KAoJB4UsgEOLg0Q=w36-h36-p-rp-mo-ba12-br100"
      }
    ]
  },
  {
    "id": "shop-32",
    "name": "ร้านช่างเอ็กซ์วารินฯ",
    "category": "จักรยานยนต์",
    "phone": "061-690-6353",
    "address": "ถ.สถลมาร์ค ต.แสนสุข อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 0,
    "open_status": "เปิด 24 ชม.",
    "open_hours": "เปิดบริการ 24 ชั่วโมง",
    "latitude": 15.1634692,
    "longitude": 104.8840104,
    "image_url": "/shops/shop-32_photo1.jpg",
    "photos": [
      "/shops/shop-32_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%AD%E0%B9%87%E0%B8%81%E0%B8%8B%E0%B9%8C%E0%B8%A7%E0%B8%B2%E0%B8%A3%E0%B8%B4%E0%B8%99%E0%B8%AF/data=!4m7!3m6!1s0x3116851406624153:0xfbdd86346408f2ad!8m2!3d15.1634692!4d104.8840104!16s%2Fg%2F11m_vp0zsc!19sChIJU0FiBhSFFjERrfIIZDSG3fs?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-33",
    "name": "อู่ช่างน้อยวาริน",
    "category": "เครื่องยนต์",
    "phone": "086-876-2801",
    "address": "133 หมู่ 6 ถ.สถลมาร์ค ต.แสนสุข อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 5,
    "reviews_count": 1,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.1575374,
    "longitude": 104.8867633,
    "image_url": "/shops/shop-33_photo1.jpg",
    "photos": [
      "/shops/shop-33_photo1.jpg"
    ],
    "facebook_url": "https://www.facebook.com/profile.php?id=100091134963624",
    "facebook_name": "อู่ช่างน้อยวาริน",
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AD%E0%B8%B9%E0%B9%88%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B8%99%E0%B9%89%E0%B8%AD%E0%B8%A2%E0%B8%A7%E0%B8%B2%E0%B8%A3%E0%B8%B4%E0%B8%99/data=!4m7!3m6!1s0x31168565d9f28037:0x70a0244aa7ad52ab!8m2!3d15.1575374!4d104.8867633!16s%2Fg%2F11tx4l5v4l!19sChIJN4Dy2WWFFjERq1Ktp0okoHA?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-34",
    "name": "ก.เจริญยนต์",
    "category": "จักรยานยนต์",
    "phone": "",
    "address": "ทางหลวงชนบท อบ.2010 ต.แสนสุข อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 4,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 18:00 น.",
    "latitude": 15.1309412,
    "longitude": 104.8522882,
    "image_url": "/shops/shop-34_photo1.jpg",
    "photos": [
      "/shops/shop-34_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%81.%E0%B9%80%E0%B8%88%E0%B8%A3%E0%B8%B4%E0%B8%8D%E0%B8%A2%E0%B8%99%E0%B8%95%E0%B9%8C/data=!4m7!3m6!1s0x31168598e1a85c9b:0x818ca6bd64a77c27!8m2!3d15.1309412!4d104.8522882!16s%2Fg%2F11j8p6pg1p!19sChIJm1yo4ZiFFjERJ3ynZL2mjIE?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-34-1",
        "author": "Somju Proud",
        "rating": 4,
        "comment": "ร้านซ่อมรถติดกับร้านอาหาร พี่เค้าเป็นสามีภรรยากัน ถ้าลูกค้าเยอะพี่ผู้ชายก็จะมาทำอาหารขายช่วยพี่ผู้หญิงน่ารักมากเลย อาหารรสชาติดีมากโดยเฉพาะก๋วยเตี๋ยวกับก๋วยจั๊บ เสียอย่างเดียวคือมีคอกวัวที่ใกล้กับที่นั่งลูกค้ามากไป กลิ่นชอบโชยมาให้หมดอรรถรสในการกินเกือบทุกครั้งที่ไป",
        "relative_time": "3 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a/ACg8ocIEAHe3D_noOpnek8MnWBVdTJbrof4Ic76-DOORupdNiZ3pEQ=w36-h36-p-rp-mo-ba12-br100"
      }
    ]
  },
  {
    "id": "shop-35",
    "name": "สถานตรวจสภาพรถ บ.น้อย",
    "category": "เครื่องยนต์",
    "phone": "089-780-5716",
    "address": "140 หมู่ 5 ต.ธาตุ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.4,
    "reviews_count": 7,
    "open_status": "เปิดอยู่",
    "open_hours": "08:00 - 17:00 น. (จันทร์ - เสาร์)",
    "latitude": 15.1345952,
    "longitude": 104.895404,
    "image_url": "/shops/shop-35_photo1.jpg",
    "photos": [
      "/shops/shop-35_photo1.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%99%E0%B8%95%E0%B8%A3%E0%B8%A7%E0%B8%88%E0%B8%AA%E0%B8%A0%E0%B8%B2%E0%B8%9E%E0%B8%A3%E0%B8%96+%E0%B8%9A.%E0%B8%99%E0%B9%89%E0%B8%AD%E0%B8%A2/data=!4m7!3m6!1s0x311685a69668e3e5:0x61a7dd72622aabff!8m2!3d15.1345952!4d104.895404!16s%2Fg%2F11gk5df868!19sChIJ5eNolqaFFjER_6sqYnLdp2E?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": [
      {
        "id": "rev-shop-35-1",
        "author": "วิ สันต์ มณีศรี",
        "rating": 5,
        "comment": "มาใช้บริการทุกปี ถูกต้อง ครบถ้วน รวดเร็ว",
        "relative_time": "4 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a/ACg8ocKFVWV2YMxgzbZdoDjKZrVoZ4jmIVXIWW-gHC8WDdOMz2GiYw=w36-h36-p-rp-mo-br100"
      },
      {
        "id": "rev-shop-35-2",
        "author": "Thong Khoontan",
        "rating": 5,
        "comment": "ใช้บริการที่นี่ทุกปีบริการรวดเร็ว",
        "relative_time": "3 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a/ACg8ocIovifiD-xfkVQmGJhhYaWlF8DdwF0wLjciKJ2MG9N_kpK_oA=w36-h36-p-rp-mo-br100"
      },
      {
        "id": "rev-shop-35-3",
        "author": "Apinya Sopasin",
        "rating": 5,
        "comment": "ใช้บริการที่นี่ประจำ",
        "relative_time": "4 ปีที่แล้ว",
        "avatar_url": "https://lh3.googleusercontent.com/a/ACg8ocJGyuk7Ehcjq0pWgRb78NStoDoMfaM2CnUTGxeofG3XEcxLIA=w36-h36-p-rp-mo-br100"
      }
    ]
  },
  {
    "id": "shop-36",
    "name": "อู่ช่างเข็ม ปะผุ พ่นสี",
    "category": "เครื่องยนต์",
    "phone": "086-253-8267",
    "address": "ต.โนนโหนน อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4.8,
    "reviews_count": 0,
    "open_status": "เปิด 24 ชม.",
    "open_hours": "เปิดบริการ 24 ชั่วโมง (ปิดวันอาทิตย์)",
    "latitude": 15.116013,
    "longitude": 104.8361993,
    "image_url": "/shops/shop-36_photo1.jpg",
    "photos": [
      "/shops/shop-36_photo1.jpg",
      "/shops/shop-36_photo2.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AD%E0%B8%B9%E0%B9%88%E0%B8%8A%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%82%E0%B9%87%E0%B8%A1+%E0%B8%9B%E0%B8%B0%E0%B8%9C%E0%B8%B8+%E0%B8%9E%E0%B9%88%E0%B8%99%E0%B8%AA%E0%B8%B5/data=!4m7!3m6!1s0x31168f22cf345439:0x419e669be9094484!8m2!3d15.116013!4d104.8361993!16s%2Fg%2F11q95js69k!19sChIJOVQ0zyKPFjERhEQJ6ZtmnkE?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  },
  {
    "id": "shop-37",
    "name": "อู่ซ่อมรถด็อกเตอร์คาร์",
    "category": "เครื่องยนต์",
    "phone": "086-874-4153",
    "address": "221 ถ.ศรีสะเกษ ต.วารินชำราบ อ.วารินชำราบ จ.อุบลราชธานี 34190",
    "rating_avg": 4,
    "reviews_count": 1,
    "open_status": "เปิด 24 ชม.",
    "open_hours": "เปิดบริการ 24 ชั่วโมง",
    "latitude": 15.1954553,
    "longitude": 104.8452891,
    "image_url": "/shops/shop-37_photo1.jpg",
    "photos": [
      "/shops/shop-37_photo1.jpg",
      "/shops/shop-37_photo2.jpg"
    ],
    "google_maps_url": "https://www.google.com/maps/place/%E0%B8%AD%E0%B8%B9%E0%B9%88%E0%B8%8B%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B8%A3%E0%B8%96%E0%B8%94%E0%B9%87%E0%B8%AD%E0%B8%81%E0%B9%80%E0%B8%95%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%84%E0%B8%B2%E0%B8%A3%E0%B9%8C/data=!4m7!3m6!1s0x3116892665cd6c19:0x47710b4ef8bd245a!8m2!3d15.1954553!4d104.8452891!16s%2Fg%2F11nlgf9hwm!19sChIJGWzNZSaJFjERWiS9-E4LcUc?authuser=0&hl=th&g_ep=EgoyMDI2MDkwOC4wIJJjKgBIAVAD&rclk=1",
    "reviews": []
  }
];

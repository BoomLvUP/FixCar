"use client";
import { useState, useEffect } from "react";
import { Drawer } from "vaul";
import {
  ClipboardCheck,
  CheckCircle2,
  Circle,
  X,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Car,
  Bike,
  Zap,
  Truck,
  Search,
} from "lucide-react";

export type VehicleChecklistType = "car" | "moto" | "ev" | "pickup";

interface ChecklistItem {
  id: string;
  category: string;
  title: string;
  howToCheck: string;
  warningNote: string;
}

const VEHICLE_TABS: Array<{
  id: VehicleChecklistType;
  label: string;
  shortDesc: string;
  icon: React.ReactNode;
}> = [
  {
    id: "car",
    label: "รถเก๋ง / Eco Car",
    shortDesc: "รถยนต์นั่งส่วนบุคคล เบนซิน / ไฮบริด",
    icon: <Car size={15} />,
  },
  {
    id: "moto",
    label: "มอเตอร์ไซค์",
    shortDesc: "รถจักรยานยนต์เกียร์ธรรมดา & ออโตเมติก",
    icon: <Bike size={15} />,
  },
  {
    id: "ev",
    label: "รถยนต์ไฟฟ้า (EV)",
    shortDesc: "รถพลังงานไฟฟ้า 100% (BEV)",
    icon: <Zap size={15} />,
  },
  {
    id: "pickup",
    label: "กระบะ / SUV",
    shortDesc: "รถกระบะดีเซล / รถอเนกประสงค์เดินทางไกล",
    icon: <Truck size={15} />,
  },
];

const CHECKLISTS_BY_VEHICLE: Record<VehicleChecklistType, ChecklistItem[]> = {
  car: [
    {
      id: "car-1",
      category: "ยางรถยนต์",
      title: "แรงดันลมยาง 4 ล้อ และยางอะไหล่",
      howToCheck:
        "ตรวจวัดความดันลมยางขณะยางเย็นตามป้ายข้างเสาประตูด้านคนขับ (รถเก๋ง/Eco Car ทั่วไปอยู่ที่ 30–34 psi และยางอะไหล่ 40–45 psi)",
      warningNote:
        "ลมยางอ่อนเกินไปทำให้แก้มยางบิดตัวเกิดความร้อนสะสมสูง เสี่ยงยางระเบิดเมื่อวิ่งทางไกลด้วยความเร็ว",
    },
    {
      id: "car-2",
      category: "เครื่องยนต์",
      title: "ระดับน้ำมันเครื่องยนต์ (ก้านวัด)",
      howToCheck:
        "จอดรถบนพื้นราบหลังดับเครื่อง 5 นาที ดึงก้านวัดออกมาเช็ด เสียบกลับเข้าไปแล้วดึงดูระดับ ต้องอยู่ระหว่างขีด Min และ Max",
      warningNote:
        "หากระดับน้ำมันเครื่องต่ำกว่าขีด Min เครื่องยนต์จะขาดการหล่อลื่น เสี่ยงชาร์ปละลายและเครื่องพังเสียหายหนัก",
    },
    {
      id: "car-3",
      category: "ระบบหล่อเย็น",
      title: "ระดับน้ำยาหล่อเย็นในถังพักน้ำสำรอง",
      howToCheck:
        "สังเกตระดับน้ำยาในกระปุกพักน้ำข้างหม้อน้ำ ต้องอยู่ระหว่างขีด Low–Full (ห้ามเปิดฝาหม้อน้ำโลหะขณะเครื่องยนต์ร้อนเด็ดขาด)",
      warningNote:
        "น้ำยาหม้อน้ำแห้งจะทำให้ความร้อนขึ้นสูง (Overheat) เครื่องดับกลางทางและฝาสูบโก่ง",
    },
    {
      id: "car-4",
      category: "ทัศนวิสัย",
      title: "น้ำฉีดกระจก และสภาพยางใบปัดน้ำฝน",
      howToCheck:
        "เติมน้ำสะอาดในกระปุกฉีดกระจกให้เต็ม และทดลองฉีดปัดดูว่ายางรีดน้ำเรียบสนิท ไม่ทิ้งคราบมัวหรือมีเสียงกระโดด",
      warningNote:
        "เมื่อเจอฝนตกหนักหรือแมลงติดกระจก ยางปัดเสื่อมสภาพจะบดบังทัศนวิสัยจนเกิดอุบัติเหตุได้ง่าย",
    },
    {
      id: "car-5",
      category: "ระบบไฟส่องสว่าง",
      title: "ไฟหน้า ไฟสูง ไฟเลี้ยว ไฟเบรก และไฟฉุกเฉิน",
      howToCheck:
        "เปิดสวิตช์ไฟรอบคันและแตะเบรกเพื่อเช็กแสงสะท้อนกับกำแพงหรือให้คนช่วยดูด้านท้ายว่าติดครบทุกดวง",
      warningNote:
        "ไฟเบรกหรือไฟท้ายขาดในเวลากลางคืน ทำให้รถคันหลังกะระยะไม่ถูกและเสี่ยงถูกชนท้ายสูงมาก",
    },
    {
      id: "car-6",
      category: "เบรก & แบตเตอรี่",
      title: "ระดับน้ำมันเบรก และอาการสตาร์ทเครื่องยนต์",
      howToCheck:
        "ดูระดับน้ำมันเบรกในกระปุกใสหน้าห้องเครื่อง และฟังเสียงไดสตาร์ทตอนบิดกุญแจ/กดปุ่มว่าหมุนคล่อง ไม่ลากยาวผิดปกติ",
      warningNote:
        "น้ำมันเบรกยุบต่ำผิดปกติมักเกิดจากผ้าเบรกใกล้หมดหรือมีจุดรั่วซึมในระบบเบรก",
    },
    {
      id: "car-7",
      category: "อุปกรณ์ฉุกเฉิน",
      title: "สายพ่วงแบตเตอรี่ แม่แรง และป้ายสะท้อนแสง",
      howToCheck:
        "เปิดท้ายรถตรวจสอบว่ามีแม่แรง ประแจขันนอตล้อ สายพ่วงแบตเตอรี่ และไฟฉายติดรถครบพร้อมใช้งาน",
      warningNote:
        "เมื่อรถเสียในจุดอับสัญญาณหรือช่วงดึก อุปกรณ์พื้นฐานช่วยแก้เหตุเฉพาะหน้าได้อย่างปลอดภัย",
    },
  ],

  moto: [
    {
      id: "moto-1",
      category: "ยาง & ล้อ",
      title: "ลมยางหน้า–หลัง และสภาพดอกยาง/รอยรั่วซึม",
      howToCheck:
        "เติมลมยางมาตรฐานมอเตอร์ไซค์ทั่วไป ล้อหน้าประมาณ 28–30 psi และล้อหลัง 32–34 psi (ซ้อนสองเพิ่มหลังเป็น 36 psi) พร้อมเช็กตะปูตำ",
      warningNote:
        "มอเตอร์ไซค์ยางอ่อนจะส่ายเวลาเข้าโค้งและเสี่ยงยางในรั่วซึมหรือขอบยางปลิ้นได้ง่าย",
    },
    {
      id: "moto-2",
      category: "ระบบส่งกำลัง",
      title: "ความตึงโซ่–สเตอร์ (รถเกียร์) หรือสายพาน (ออโตเมติก)",
      howToCheck:
        "รถโซ่: กดเช็กระยะหย่อนโซ่ควรอยู่ที่ 2–3 ซม. และหยอดน้ำมันหล่อลื่น / รถออโตเมติก: สังเกตอาการออกตัวกระตุกหรือเสียงดังจากห้องสายพาน",
      warningNote:
        "โซ่หย่อนเกินไปอาจหลุดขัดสเตอร์ล้อหลังล็อกกะทันหัน หรือสายพานเก่าเกิน 20,000 กม. เสี่ยงขาดกลางทาง",
    },
    {
      id: "moto-3",
      category: "เครื่องยนต์",
      title: "ระดับน้ำมันเครื่อง 4 จังหวะ และน้ำมันเฟืองท้าย",
      howToCheck:
        "ตั้งขาตั้งคู่บนพื้นราบ หมุนก้านวัดหรือมองช่องตาแมวข้างแคร้งเครื่อง ระดับน้ำมันต้องไม่ต่ำกว่าขีดล่าง",
      warningNote:
        "มอเตอร์ไซค์ใช้น้ำมันเครื่องปริมาณน้อย (0.8–1 ลิตร) หากพร่องหรือแห้งลูกสูบจะติดทันที",
    },
    {
      id: "moto-4",
      category: "ระบบเบรก",
      title: "ความหนาผ้าเบรก และระยะฟรีก้านเบรกมือ/ขาเบรก",
      howToCheck:
        "ก้มดูร่องสึกผ้าเบรกดิสก์และระดับน้ำมันเบรกที่กระปุกแฮนด์ บีบมือเบรกและเหยียบเบรกหลังต้องตึงมือ ไม่จมลึกติดปลอกแฮนด์",
      warningNote:
        "ผ้าเบรกหมดจนเหล็กสีจานเบรกทำให้เบรกไม่อยู่และต้องเสียค่าเปลี่ยนจานเบรกเพิ่ม",
    },
    {
      id: "moto-5",
      category: "ระบบไฟฟ้า",
      title: "ไฟหน้า ไฟท้าย ไฟเบรก ไฟเลี้ยวซ้าย–ขวา และเสียงแตร",
      howToCheck:
        "เปิดสวิตช์กุญแจ ทดสอบไฟเลี้ยวทั้งสองข้าง กำเบรกหน้าและเหยียบเบรกหลังดูว่าไฟเบรกสว่างขึ้นชัดเจน",
      warningNote:
        "รถมอเตอร์ไซค์คันเล็ก หากไฟท้ายขาดตอนกลางคืน รถยนต์ที่ตามหลังจะมองแทบไม่เห็นเลย",
    },
    {
      id: "moto-6",
      category: "สตาร์ท & คันเร่ง",
      title: "กำลังไฟแบตเตอรี่ หัวเทียน และการคืนตัวของปลอกคันเร่ง",
      howToCheck:
        "กดปุ่มสตาร์ทมือต้องติดง่ายไม่อืด และลองบิด–ปล่อยคันเร่งต้องดีดกลับสุดทันทีไม่ฝืดค้าง",
      warningNote:
        "สายคันเร่งฝืดหรือค้างเป็นสาเหตุหลักที่ทำให้รถพุ่งเสียหลักควบคุมไม่ได้",
    },
    {
      id: "moto-7",
      category: "ความปลอดภัย",
      title: "กระจกมองข้างแน่นไม่พับเอง หมวกกันน็อก และเอกสาร พ.ร.บ.",
      howToCheck:
        "ปรับมุมกระจกมองหลังทั้งสองข้างให้แน่น ตรวจสายรัดคางหมวกกันน็อก และเช็กวันหมดอายุภาษี/พ.ร.บ. ใต้เบาะ",
      warningNote:
        "การสวมหมวกกันน็อกและล็อกสายรัดคางช่วยลดการบาดเจ็บรุนแรงเมื่อเกิดเหตุไม่คาดคิด",
    },
  ],

  ev: [
    {
      id: "ev-1",
      category: "แบตเตอรี่แรงดันสูง",
      title: "เปอร์เซ็นต์แบตเตอรี่ (SoC %) และวางแผนจุดชาร์จระหว่างทาง",
      howToCheck:
        "ตรวจสอบระยะทางวิ่งคงเหลือ (Range) เทียบกับระยะทางจริงเผื่อสำรองอย่างน้อย 20% และเช็กสถานะตู้ DC Fast Charge บนเส้นทาง",
      warningNote:
        "ห้ามปล่อยแบตเตอรี่เหลือต่ำกว่า 10% ในเส้นทางต่างอำเภอ เพราะหากตู้ชาร์จเต็มหรือขัดข้องจะต้องเรียกรถสไลด์เท่านั้น",
    },
    {
      id: "ev-2",
      category: "ยางเฉพาะรถ EV",
      title: "แรงดันลมยาง EV (36–42 psi) และชุดปะยางฉุกเฉิน",
      howToCheck:
        "ตรวจค่าลมยางผ่านจอ TPMS หน้าปัดรถ (รถ EV มีน้ำหนักแบตเตอรี่มาก ลมยางมาตรฐานมักสูงกว่ารถน้ำมัน) และเช็กวันหมดอายุน้ำยาปะยางฉุกเฉิน",
      warningNote:
        "รถ EV ส่วนใหญ่ไม่มียางอะไหล่ติดรถ ต้องพึ่งปั๊มลมไฟฟ้าและน้ำยาปะยางฉุกเฉินท้ายรถเป็นหลัก",
    },
    {
      id: "ev-3",
      category: "ระบบระบายความร้อน EV",
      title: "ระดับน้ำยาหล่อเย็นแบตเตอรี่และมอเตอร์ (EV Coolant)",
      howToCheck:
        "เปิดฝากระโปรงหน้าดูระดับน้ำยาหล่อเย็นในถังพัก (ห้ามเปิดฝาหรือเติมน้ำเปล่าเอง เพราะเป็นน้ำยาชนิดค่าการนำไฟฟ้าต่ำเฉพาะ EV)",
      warningNote:
        "หากระดับน้ำยาต่ำกว่าขีด Min ระบบระบายความร้อนแบตเตอรี่ขณะชาร์จเร็ว (DC) อาจตัดการทำงาน",
    },
    {
      id: "ev-4",
      category: "แบตเตอรี่เสริม 12V",
      title: "สุขภาพแบตเตอรี่ลูกเล็ก 12V (Auxiliary Battery)",
      howToCheck:
        "เช็กสถานะไฟเตือนรูปแบตเตอรี่ 12V บนหน้าจอรถ หรืออายุการใช้งานหากเกิน 2 ปีควรตรวจวัดแรงดันก่อนเดินทางไกล",
      warningNote:
        "แม้แบตลูกใหญ่เต็ม 100% แต่ถ้าแบตลูกเล็ก 12V หมด รถ EV จะเปิดระบบเข้าเกียร์ Ready ไม่ได้เลย",
    },
    {
      id: "ev-5",
      category: "ระบบเบรก & ชะลอความเร็ว",
      title: "ระดับน้ำมันเบรก และการทำงานของโหมดดึงพลังงานกลับ (Regen)",
      howToCheck:
        "ตรวจระดับน้ำมันเบรกในห้องหน้า และทดลองย้ำแป้นเบรกจริงช่วงออกตัวเพื่อไล่สนิมผิวหน้าจานเบรก",
      warningNote:
        "เวลาแบตเต็ม 100% ระบบหน่วง Regen บางรุ่นจะทำงานน้อยลง ต้องเผื่อระยะเหยียบแป้นเบรกมากขึ้น",
    },
    {
      id: "ev-6",
      category: "อุปกรณ์ชาร์จฉุกเฉิน",
      title: "สายชาร์จพกพา (Portable Charger) และสายพ่วง 12V",
      howToCheck:
        "ตรวจสอบว่านำสายชาร์จฉุกเฉินเสียบปลั๊กบ้าน (Emergency EVSE) ติดไว้ใน Frunk หรือท้ายรถเรียบร้อย",
      warningNote:
        "สายชาร์จพกพาช่วยเติมไฟฉุกเฉินจากปลั๊กที่ได้มาตรฐานในที่พักเมื่ออยู่นอกเขตสถานีชาร์จ",
    },
    {
      id: "ev-7",
      category: "ทัศนวิสัย & กล้องรอบคัน",
      title: "น้ำฉีดกระจก เลนส์กล้อง 360° และเซนเซอร์ระบบช่วยขับขี่ (ADAS)",
      howToCheck:
        "เติมน้ำฉีดกระจก และใช้ผ้าไมโครไฟเบอร์เช็ดคราบโคลนบนเลนส์กล้องหน้า–หลังและเรดาร์กันชนให้สะอาด",
      warningNote:
        "คราบโคลนบังกล้องหรือเรดาร์จะทำให้ระบบเตือนการชนและควบคุมเลนทำงานคลาดเคลื่อน",
    },
  ],

  pickup: [
    {
      id: "pk-1",
      category: "ยาง & น้ำหนักบรรทุก",
      title: "แรงดันลมยางตามน้ำหนักบรรทุก และยางอะไหล่ใต้ท้องรถ",
      howToCheck:
        "รถเปล่าเติมประมาณ 33–36 psi หากบรรทุกของหนักล้อหลังควรเพิ่มเป็น 40–45 psi ตามคู่มือ และก้มเช็กโซ่ยึดยางอะไหล่ใต้กระบะ",
      warningNote:
        "การบรรทุกหนักแต่เติมลมยางเท่าเดิมทำให้ยางหลังยุบตัวร้อนจัดและเสี่ยงระเบิดบนทางหลวง",
    },
    {
      id: "pk-2",
      category: "เครื่องยนต์ดีเซล",
      title: "ระดับน้ำมันเครื่อง สายพานหน้าเครื่อง และไฟเตือนกรองดักน้ำ",
      howToCheck:
        "ชักก้านวัดน้ำมันเครื่อง ตรวจสภาพสายพานหน้าเครื่องว่าไม่แตกลายงา และดูหน้าปัดว่าไม่มีไฟเตือนน้ำในกรองโซลาร์โชว์",
      warningNote:
        "หากมีน้ำสะสมในกรองเชื้อเพลิงดีเซลจะทำให้หัวฉีดคอมมอนเรลเสียหายราคาสูง",
    },
    {
      id: "pk-3",
      category: "ระบบระบายความร้อน",
      title: "น้ำยาหล่อเย็นหม้อน้ำ ท่อยางหม้อน้ำ และอินเตอร์คูลเลอร์",
      howToCheck:
        "ดูระดับน้ำยาในถังพัก บีบเช็กท่อยางหม้อน้ำขณะเครื่องเย็นว่าไม่บวมพองหรือแข็งกรอบ และไม่มีคราบน้ำมันซึมตามท่อเทอร์โบ",
      warningNote:
        "รถกระบะลากจูงหรือขึ้นทางชันใช้ภาระเครื่องสูง หากท่อยางแตกกลางทางเครื่องจะน็อกทันที",
    },
    {
      id: "pk-4",
      category: "เบรก คลัตช์ & พวงมาลัย",
      title: "น้ำมันเบรก น้ำมันคลัตช์ และน้ำมันพาวเวอร์พวงมาลัย",
      howToCheck:
        "ตรวจระดับของเหลวทั้ง 3 กระปุกในห้องเครื่องให้อยู่ในเกณฑ์ Max และลองหมุนพวงมาลัยซ้าย–ขวาสุดว่าไม่มีเสียงหอน",
      warningNote:
        "น้ำมันคลัตช์รั่วจะทำให้เหยียบคลัตช์จมและเข้าเกียร์ไม่ได้กลางทาง",
    },
    {
      id: "pk-5",
      category: "ช่วงล่าง & สัมภาระ",
      title: "โช้คอัพ แหนบ และการผูกมัดสัมภาระท้ายกระบะ",
      howToCheck:
        "ก้มดูแกนโช้คอัพ 4 ต้นว่าไม่มีคราบน้ำมันเยิ้ม และดึงเชือก/สายรัดก๊อกแก๊กยึดของท้ายกระบะพร้อมคลุมผ้าใบให้แน่นหนา",
      warningNote:
        "สิ่งของปลิวหลุดจากท้ายกระบะเป็นอันตรายร้ายแรงต่อรถคันหลังและผิดกฎหมายจราจร",
    },
    {
      id: "pk-6",
      category: "ระบบไฟส่องสว่าง",
      title: "ไฟหน้า ไฟตัดหมอก ไฟเบรกดวงที่ 3 และไฟส่องป้ายทะเบียน",
      howToCheck:
        "เดินตรวจรอบคัน โดยเฉพาะไฟท้ายและไฟเลี้ยวหลังที่มักมีฝุ่นโคลนเกาะหรือขั้วหลวมจากการวิ่งทางขรุขระ",
      warningNote:
        "โคมไฟท้ายเปื้อนโคลนหนาทึบทำให้รถคันหลังมองไม่เห็นสัญญาณไฟเบรกในระยะไกล",
    },
    {
      id: "pk-7",
      category: "อุปกรณ์กู้ภัยติดรถ",
      title: "สายพ่วงแบตเส้นใหญ่ แม่แรงไฮดรอลิก และสลิงลากจูง",
      howToCheck:
        "รถดีเซลใช้กระแสสตาร์ทสูง ต้องใช้สายพ่วงแบตทองแดงเส้นหนา (500A ขึ้นไป) พร้อมตรวจด้ามขันแม่แรงใต้เบาะหลัง",
      warningNote:
        "สายพ่วงแบตเส้นเล็กของรถเก๋งมักจ่ายไฟไม่พอสตาร์ทเครื่องดีเซลขนาด 2.4–3.0 ลิตร",
    },
  ],
};

const STORAGE_KEY = "fixcar_pretrip_progress_v2";

function detectInitialVehicleType(): VehicleChecklistType {
  if (typeof window === "undefined") return "car";
  try {
    const explicitType = localStorage.getItem("fixcar_active_vehicle_type");
    if (
      explicitType === "car" ||
      explicitType === "moto" ||
      explicitType === "ev" ||
      explicitType === "pickup"
    ) {
      return explicitType;
    }

    const raw = localStorage.getItem("fixcar_vehicle_profile");
    if (!raw) return "car";
    const profile = JSON.parse(raw);
    if (
      profile?.vehicleType === "car" ||
      profile?.vehicleType === "moto" ||
      profile?.vehicleType === "ev" ||
      profile?.vehicleType === "pickup"
    ) {
      return profile.vehicleType;
    }
    const text = `${profile.name || ""} ${profile.brand || ""} ${profile.model || ""}`.toLowerCase();
    if (
      /wave|pcx|click|scoopy|forza|fino|finn|aerox|nmax|filano|vespa|msx|cbr|r15|มอเตอร์|มอไซค์|จักรยานยนต์/.test(
        text
      )
    ) {
      return "moto";
    }
    if (/byd|atto|dolphin|seal|tesla|neta|ora|deepal|aion|mg4|ep|ev|ไฟฟ้า/.test(text)) {
      return "ev";
    }
    if (/hilux|revo|vigo|d-max|dmax|ranger|triton|navara|fortuner|mu-x|everest|pajero|กระบะ/.test(text)) {
      return "pickup";
    }
  } catch {}
  return "car";
}

interface PreTripChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PreTripChecklistModal({ isOpen, onClose }: PreTripChecklistModalProps) {
  const [vehicleType, setVehicleType] = useState<VehicleChecklistType>("car");
  const [checkedByType, setCheckedByType] = useState<Record<VehicleChecklistType, string[]>>({
    car: [],
    moto: [],
    ev: [],
    pickup: [],
  });
  const [expandedId, setExpandedId] = useState<string | null>("car-1");

  useEffect(() => {
    if (!isOpen) return;
    const detected = detectInitialVehicleType();
    setVehicleType(detected);
    setExpandedId(CHECKLISTS_BY_VEHICLE[detected][0]?.id || null);

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setCheckedByType((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {}
  }, [isOpen]);

  const currentItems = CHECKLISTS_BY_VEHICLE[vehicleType];
  const checkedIds = checkedByType[vehicleType] || [];

  const persistProgress = (next: Record<VehicleChecklistType, string[]>) => {
    setCheckedByType(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const toggleCheck = (id: string) => {
    const current = checkedByType[vehicleType] || [];
    const updatedForType = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    persistProgress({
      ...checkedByType,
      [vehicleType]: updatedForType,
    });
  };

  const handleReset = () => {
    persistProgress({
      ...checkedByType,
      [vehicleType]: [],
    });
  };

  const handleSelectVehicleType = (type: VehicleChecklistType) => {
    setVehicleType(type);
    setExpandedId(CHECKLISTS_BY_VEHICLE[type][0]?.id || null);
  };

  const percent = Math.round((checkedIds.length / currentItems.length) * 100);
  const isAllDone = checkedIds.length === currentItems.length;
  const activeTabMeta = VEHICLE_TABS.find((t) => t.id === vehicleType)!;

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" />
        <Drawer.Content className="bg-white flex flex-col rounded-t-[32px] max-h-[92vh] fixed inset-x-0 bottom-0 z-50 p-5 shadow-2xl outline-none max-w-xl w-full mx-auto">
          <div className="mx-auto w-12 h-1.5 rounded-full bg-gray-300 mb-3 cursor-grab shrink-0" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-blue-50 text-[#1a73e8] border border-blue-100 flex items-center justify-center font-bold">
                <ClipboardCheck size={20} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-black text-slate-900 leading-tight">
                    เช็กลิสต์ตรวจรถ 5 นาที
                  </h2>
                  <span className="px-2 py-0.5 bg-blue-50 text-[#1a73e8] text-[10px] font-black rounded-md border border-blue-200">
                    แยกตามประเภทรถ
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  เลือกรถของคุณเพื่อตรวจเช็กจุดสำคัญให้ตรงรุ่นก่อนเดินทาง
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* 4 Vehicle Type Selector Tabs */}
          <div className="pt-3 shrink-0 space-y-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {VEHICLE_TABS.map((tab) => {
                const isActive = vehicleType === tab.id;
                const doneCount = (checkedByType[tab.id] || []).length;
                const totalCount = CHECKLISTS_BY_VEHICLE[tab.id].length;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectVehicleType(tab.id)}
                    className={`p-2.5 rounded-2xl border text-left transition flex flex-col justify-between gap-1 ${
                      isActive
                        ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={isActive ? "text-blue-300" : "text-[#1a73e8]"}>
                        {tab.icon}
                      </span>
                      <span
                        className={`text-[9.5px] font-black px-1.5 py-0.2 rounded-full ${
                          doneCount === totalCount
                            ? "bg-emerald-500 text-white"
                            : isActive
                            ? "bg-white/15 text-slate-200"
                            : "bg-white text-slate-500 border border-slate-200"
                        }`}
                      >
                        {doneCount}/{totalCount}
                      </span>
                    </div>
                    <span className="text-[11px] font-black leading-tight">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Progress Card for Selected Vehicle */}
            <div
              className={`p-3.5 rounded-2xl border transition-all ${
                isAllDone
                  ? "bg-emerald-50/80 border-emerald-200 text-emerald-900"
                  : "bg-slate-50 border-slate-200/80 text-slate-800"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-black text-xs">
                    <ShieldCheck
                      size={16}
                      className={isAllDone ? "text-emerald-600 shrink-0" : "text-[#1a73e8] shrink-0"}
                    />
                    <span className="truncate">
                      {isAllDone
                        ? `${activeTabMeta.label}: พร้อมออกเดินทาง 100%!`
                        : `${activeTabMeta.label} — ตรวจแล้ว ${checkedIds.length}/${currentItems.length} รายการ`}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-slate-500 mt-0.5 pl-5">{activeTabMeta.shortDesc}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-black">{percent}%</span>
                  {checkedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-slate-500 hover:text-rose-600 hover:border-rose-200 flex items-center gap-1 transition"
                      title="ล้างรายการที่ติ๊กไว้ของรถประเภทนี้"
                    >
                      <RotateCcw size={11} />
                      <span>เริ่มใหม่</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden mt-2.5">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    isAllDone ? "bg-emerald-500" : "bg-[#1a73e8]"
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Tailored Checklist Items */}
          <div className="overflow-y-auto flex-1 mt-3 space-y-2 pr-0.5 no-scrollbar pb-6">
            {currentItems.map((item) => {
              const isChecked = checkedIds.includes(item.id);
              const isExpanded = expandedId === item.id;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border transition-all ${
                    isChecked
                      ? "bg-emerald-50/40 border-emerald-200"
                      : "bg-white border-slate-200/90 hover:border-slate-300"
                  }`}
                >
                  <div
                    onClick={() => toggleCheck(item.id)}
                    className="p-3 flex items-start justify-between gap-2.5 cursor-pointer select-none"
                  >
                    <div className="flex items-start gap-2.5 flex-1">
                      <button
                        type="button"
                        className="mt-0.5 shrink-0 text-[#1a73e8]"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCheck(item.id);
                        }}
                      >
                        {isChecked ? (
                          <CheckCircle2 size={20} className="text-emerald-600 fill-emerald-100" />
                        ) : (
                          <Circle size={20} className="text-slate-300" />
                        )}
                      </button>
                      <div>
                        <span className="text-[10px] font-bold text-[#1a73e8] bg-blue-50 px-1.5 py-0.5 rounded">
                          {item.category}
                        </span>
                        <h4
                          className={`text-xs font-black leading-snug mt-1 ${
                            isChecked ? "text-slate-400 line-through" : "text-slate-900"
                          }`}
                        >
                          {item.title}
                        </h4>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedId(isExpanded ? null : item.id);
                      }}
                      className="p-1 text-slate-400 hover:text-slate-700 shrink-0"
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 text-[11px] space-y-2">
                      <div className="text-slate-700 bg-slate-50 rounded-xl p-2.5 leading-relaxed">
                        <span className="font-black text-slate-900 flex items-center gap-1 mb-0.5">
                          <Search size={12} className="text-[#1a73e8]" /> วิธีตรวจเช็กด้วยตนเอง:
                        </span>
                        {item.howToCheck}
                      </div>
                      <div className="text-amber-900 bg-amber-50/80 border border-amber-200/60 rounded-xl p-2.5 leading-relaxed flex items-start gap-1.5">
                        <AlertTriangle size={13} className="shrink-0 text-amber-600 mt-0.5" />
                        <span>{item.warningNote}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

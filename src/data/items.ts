export type Unit =
  | 'Kilogram'
  | 'Gram'
  | 'Packet'
  | 'Piece'
  | 'Bar'
  | 'Litre'
  | 'Litre/KG'
  | 'Sachet'
  | 'Bottle'
  | 'ML'

export interface Item {
  serial: number
  code: number
  en: string
  hi: string
  unit: Unit
}

/** Hindi unit names used in the PDF form */
export const UNIT_HI: Record<Unit, string> = {
  Kilogram: 'किलोग्राम',
  Gram: 'ग्राम',
  Packet: 'पैकेट',
  Piece: 'नग',
  Bar: 'बार',
  Litre: 'लीटर',
  'Litre/KG': 'लीटर/किग्रा',
  Sachet: 'सैशे',
  Bottle: 'बोतल',
  ML: 'मिली',
}

export const UNITS: Unit[] = [
  'Kilogram',
  'Gram',
  'Packet',
  'Piece',
  'Bar',
  'Litre',
  'Litre/KG',
  'Sachet',
  'Bottle',
  'ML',
]

export const ITEMS: Item[] = [
  { serial: 1, code: 1, en: 'Atta whole wheat', hi: 'आटा (गेहूँ)', unit: 'Kilogram' },
  { serial: 2, code: 2, en: 'Rice Thin Mansoori', hi: 'चावल (पतला मंसूरी)', unit: 'Kilogram' },
  { serial: 3, code: 4, en: 'Arhar Dal', hi: 'अरहर दाल', unit: 'Kilogram' },
  { serial: 4, code: 5, en: 'Urad Dal Black', hi: 'उड़द दाल (काली)', unit: 'Kilogram' },
  { serial: 5, code: 8, en: 'Chana Dal', hi: 'चना दाल', unit: 'Kilogram' },
  { serial: 6, code: 9, en: 'Malka Masoor Dal', hi: 'मलका मसूर दाल', unit: 'Kilogram' },
  { serial: 7, code: 10, en: 'Moong Dal', hi: 'मूँग दाल', unit: 'Kilogram' },
  { serial: 8, code: 11, en: 'Tea', hi: 'चाय', unit: 'Kilogram' },
  { serial: 9, code: 12, en: 'Iodised Salt', hi: 'आयोडीन युक्त नमक', unit: 'Kilogram' },
  { serial: 10, code: 14, en: 'Matar Safed Dana', hi: 'मटर सफेद दाना', unit: 'Kilogram' },
  { serial: 11, code: 16, en: 'Chana Desi', hi: 'चना देसी', unit: 'Kilogram' },
  { serial: 12, code: 17, en: 'Bhuna Chana', hi: 'भुना चना', unit: 'Kilogram' },
  { serial: 13, code: 19, en: 'Chana Kabuli', hi: 'चना काबुली', unit: 'Kilogram' },
  { serial: 14, code: 20, en: 'Rajma Kala', hi: 'राजमा काला', unit: 'Kilogram' },
  { serial: 15, code: 26, en: 'Chana Besan', hi: 'चना बेसन', unit: 'Kilogram' },
  { serial: 16, code: 27, en: 'Chiwda Poha', hi: 'चिवड़ा / पोहा', unit: 'Kilogram' },
  { serial: 17, code: 28, en: 'Moongfali Dana', hi: 'मूँगफली दाना', unit: 'Kilogram' },
  { serial: 18, code: 29, en: 'Suji', hi: 'सूजी', unit: 'Kilogram' },
  { serial: 19, code: 30, en: 'Maida', hi: 'मैदा', unit: 'Kilogram' },
  { serial: 20, code: 31, en: 'Soyabean Bari', hi: 'सोयाबीन बड़ी', unit: 'Kilogram' },
  { serial: 21, code: 32, en: 'Sewai', hi: 'सेवई', unit: 'Kilogram' },
  { serial: 22, code: 33, en: 'Daliya', hi: 'दलिया', unit: 'Kilogram' },
  { serial: 23, code: 34, en: 'Sugar Bada Dana', hi: 'चीनी (बड़ा दाना)', unit: 'Kilogram' },
  { serial: 24, code: 35, en: 'Gud or Jaggery', hi: 'गुड़', unit: 'Kilogram' },
  { serial: 25, code: 36, en: 'Red Chilli Pisi', hi: 'लाल मिर्च पिसी', unit: 'Kilogram' },
  { serial: 26, code: 39, en: 'Turmeric Powder', hi: 'हल्दी पाउडर', unit: 'Kilogram' },
  { serial: 27, code: 40, en: 'Coriander Powder', hi: 'धनिया पाउडर', unit: 'Kilogram' },
  { serial: 28, code: 41, en: 'Garam Masala', hi: 'गरम मसाला', unit: 'Kilogram' },
  { serial: 29, code: 42, en: 'Chhola Masala', hi: 'छोला मसाला', unit: 'Kilogram' },
  { serial: 30, code: 43, en: 'Sabji Masala', hi: 'सब्जी मसाला', unit: 'Kilogram' },
  { serial: 31, code: 47, en: 'Sabut Mirch', hi: 'साबुत मिर्च', unit: 'Kilogram' },
  { serial: 32, code: 48, en: 'Dhaniya Khadi', hi: 'धनिया खड़ी', unit: 'Kilogram' },
  { serial: 33, code: 53, en: 'Tez Patta', hi: 'तेज पत्ता', unit: 'Gram' },
  { serial: 34, code: 54, en: 'Ajwain', hi: 'अजवाइन', unit: 'Kilogram' },
  { serial: 35, code: 55, en: 'Heeng', hi: 'हींग', unit: 'Kilogram' },
  { serial: 36, code: 58, en: 'Jeera', hi: 'जीरा', unit: 'Kilogram' },
  { serial: 37, code: 59, en: 'Meetha Soda', hi: 'मीठा सोडा', unit: 'Gram' },
  { serial: 38, code: 60, en: 'Makhana Lava', hi: 'मखाना लावा', unit: 'Kilogram' },
  { serial: 39, code: 61, en: 'Kismish', hi: 'किशमिश', unit: 'Kilogram' },
  { serial: 40, code: 64, en: 'Nariyal', hi: 'नारियल', unit: 'Kilogram' },
  { serial: 41, code: 67, en: 'Mix Achaar', hi: 'मिक्स अचार', unit: 'Kilogram' },
  { serial: 42, code: 69, en: 'Biscuit Glucose (100 Gm)', hi: 'बिस्किट ग्लूकोज़ (100 ग्राम)', unit: 'Packet' },
  { serial: 43, code: 70, en: 'Soyabean Refined Oil', hi: 'सोयाबीन रिफाइंड तेल', unit: 'Kilogram' },
  { serial: 44, code: 71, en: 'Mustard Oil', hi: 'सरसों का तेल', unit: 'Kilogram' },
  { serial: 45, code: 73, en: 'Lai', hi: 'लाई', unit: 'Kilogram' },
  { serial: 46, code: 75, en: 'Rusk Suji (1 KG)', hi: 'रस्क सूजी (1 किग्रा)', unit: 'Piece' },
  { serial: 47, code: 77, en: 'Horlicks', hi: 'हॉर्लिक्स', unit: 'Kilogram' },
  { serial: 48, code: 81, en: 'Gulab Jamun Mix', hi: 'गुलाब जामुन मिक्स', unit: 'Kilogram' },
  { serial: 49, code: 82, en: 'Machis', hi: 'माचिस', unit: 'Piece' },
  { serial: 50, code: 83, en: 'Namkeen Mix', hi: 'नमकीन मिक्स', unit: 'Kilogram' },
  { serial: 51, code: 96, en: 'Black Salt', hi: 'काला नमक', unit: 'Kilogram' },
  { serial: 52, code: 98, en: 'Eno 5 gm sachet', hi: 'ईनो 5 ग्राम सैशे', unit: 'Kilogram' },
  { serial: 53, code: 102, en: 'Bathing Soap (monthly, 100 gm)', hi: 'नहाने का साबुन (मासिक, 100 ग्राम)', unit: 'Bar' },
  { serial: 54, code: 112, en: 'Dishwash Bar 150 gm', hi: 'बर्तन धोने का बार (150 ग्राम)', unit: 'Bar' },
  { serial: 55, code: 113, en: 'Dishwash Detergent', hi: 'डिशवॉश डिटर्जेंट', unit: 'Litre/KG' },
  { serial: 56, code: 114, en: 'Dove Shampoo 5 ml', hi: 'डव शैम्पू (5 मिली)', unit: 'Sachet' },
  { serial: 57, code: 115, en: 'Hair Oil Amla 100 ml', hi: 'बालों का तेल आँवला (100 मिली)', unit: 'Bottle' },
  { serial: 58, code: 119, en: 'Harpic Toilet Cleaner', hi: 'हार्पिक टॉयलेट क्लीनर', unit: 'Litre' },
  { serial: 59, code: 121, en: 'Jhadoo Phool', hi: 'झाड़ू फूल', unit: 'Piece' },
  { serial: 60, code: 122, en: 'Jhadoo Stick', hi: 'झाड़ू सींक', unit: 'Piece' },
  { serial: 61, code: 124, en: 'Mosquito Liquid Machine', hi: 'मच्छर लिक्विड मशीन', unit: 'Piece' },
  { serial: 62, code: 125, en: 'Mosquito Liquid Refill', hi: 'मच्छर लिक्विड रिफिल', unit: 'Piece' },
  { serial: 63, code: 128, en: 'Phenyl 5 litre pack', hi: 'फिनाइल (5 लीटर पैक)', unit: 'Bottle' },
  { serial: 64, code: 133, en: 'Dettol Quality 60 ml', hi: 'डेटॉल (60 मिली)', unit: 'ML' },
  { serial: 65, code: 151, en: 'Bimbaar 250 gm', hi: 'बिम बार (250 ग्राम)', unit: 'Gram' },
  { serial: 66, code: 153, en: 'Tooth Brush (quarterly)', hi: 'टूथब्रश (त्रैमासिक)', unit: 'Piece' },
  { serial: 67, code: 154, en: 'Tooth Paste 100 gm', hi: 'टूथपेस्ट (100 ग्राम)', unit: 'Gram' },
  { serial: 68, code: 155, en: 'Tongue Cleaner (six monthly)', hi: 'जीभी / टंग क्लीनर (छमाही)', unit: 'Piece' },
  { serial: 69, code: 156, en: 'Clothing Soap (monthly, 100 gm)', hi: 'कपड़े धोने का साबुन (मासिक, 100 ग्राम)', unit: 'Gram' },
  { serial: 70, code: 162, en: 'Phy Ball (six monthly)', hi: 'फिनाइल गोली / फाई बॉल (छमाही)', unit: 'Piece' },
]

export const FOOD_ITEMS = ITEMS.filter((i) => i.serial <= 52)
export const DAILY_ITEMS = ITEMS.filter((i) => i.serial >= 53)
export const CUSTOM_LIMIT = 10

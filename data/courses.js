// ทะเบียนวิชา  เรียงตามลำดับที่แสดงบนหน้าแรก
//   id    ชื่อย่อ ตัวพิมพ์เล็กกับตัวเลขเท่านั้น ใช้ในลิงก์และชื่อโฟลเดอร์สไลด์
//   th    ชื่อที่แสดง      en  ชื่อรอง (ไม่มีก็ได้)
//   color สีประจำวิชา     fg  สีตัวหนังสือบนสีวิชา (ไม่ใส่ = ขาว)
//   a     [สีเน้นโหมดสว่าง, สีเน้นโหมดมืด] ใส่เมื่อสีวิชาอ่อนจนอ่านบนพื้นขาวไม่ออก
//   art   ภาพปกใน art.js   (ไม่ใส่ = ลายกลาง)
//   data  ไฟล์เนื้อหาในโฟลเดอร์ data  (ไม่ใส่ = ยังไม่มีแบบฝึก)
// วิธีเพิ่มเนื้อหาวิชาอยู่ใน README.md และ data/_template.js
window.LIST = [
  {id: 'cp422012', code: 'CP422012', th: 'เครือข่ายไร้สาย มือถือ และ IoT', en: 'Introduction to Wireless and Mobile Networks with IoT', color: '#1c48cf', art: 'waves', data: ['cp422012']},
  {id: 'cp422013', code: 'CP422013', th: 'วิศวกรรมระบบคอมพิวเตอร์', en: 'System Engineer', color: '#bf3d09', art: 'stack', data: ['cp422013', 'cp422013-calc']},
  {id: 'cp422031', code: 'CP422031', th: 'Introduction to Cybersecurity', color: '#0b6b4f', art: 'shield'},
  {id: 'cp422032', code: 'CP422032', th: 'Cloud Computing', color: '#0b7285', art: 'cloud'},
  {id: 'cp422641', code: 'CP422641', th: 'Artificial Intelligence in Cybersecurity', color: '#7b2d8e', art: 'net'},
  {id: 'li101002', code: 'LI101002', th: 'English II', color: '#ffc22e', fg: '#1a1f33', a: ['#7a5600', '#ffd25e'], art: 'talk'},
  {id: 'md660401', code: 'MD660401', th: 'Drugs in Daily Life', color: '#c2255c', art: 'pills'}
];

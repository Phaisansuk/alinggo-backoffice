export enum LegalRegistrationStatus {
  DOCUMENTS_PENDING = 'DOCUMENTS_PENDING', // รอ Owner อัปโหลดเอกสาร
  DOCUMENTS_SUBMITTED = 'DOCUMENTS_SUBMITTED', // Owner ส่งเอกสารให้ตรวจสอบแล้ว
  PENDING_PAYMENT = 'PENDING_PAYMENT', // Admin อนุมัติเอกสารแล้ว รอ Owner ชำระเงิน
  PROCESSING = 'PROCESSING', // Owner จ่ายเงินแล้ว Admin กำลังดำเนินการ
  COMPLETED = 'COMPLETED', // ดำเนินการเสร็จสิ้น
  REJECTED = 'REJECTED', // Admin ปฏิเสธเอกสาร Owner ต้องแก้ไข
}

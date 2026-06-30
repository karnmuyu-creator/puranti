// database.js - Mock Database for Shonan Unitech Procurement System

const DB_KEY = 'SHONAN_PROCUREMENT_DB';

// Seed Initial Data
const SEED_USERS = [
  { empId: 'P001', name: 'นายสมชาย ใจดี', dept: 'จัดซื้อ', role: 'officer', email: 'somchai@shonan.co.th', password: '123456', needsPasswordChange: true },
  { empId: 'C001', name: 'นางสาวสมศรี สวยงาม', dept: 'จัดซื้อ', role: 'chief', email: 'somsri@shonan.co.th', password: '123456', needsPasswordChange: true },
  { empId: 'M001', name: 'นายวิชัย รวยดี', dept: 'จัดซื้อ', role: 'manager', email: 'wichai@shonan.co.th', password: '123456', needsPasswordChange: true },
  { empId: 'D001', name: 'นายประเสริฐ ดีเลิศ', dept: 'ฝ่ายผลิต A', role: 'production', email: 'prasert@shonan.co.th', password: '123456', needsPasswordChange: true },
  { empId: 'D002', name: 'นางวันดี มีสุข', dept: 'ฝ่ายผลิต B', role: 'production', email: 'wandee@shonan.co.th', password: '123456', needsPasswordChange: true },
  { empId: 'E001', name: 'นายชินจิ ซาโตะ', dept: 'ผู้บริหาร', role: 'executive', email: 'sato@shonan.co.th', password: '123456', needsPasswordChange: true }
];

const SEED_SUPPLIERS = [
  { id: 'S001', code: 'S001', name: 'บริษัท สยามสตีล จำกัด (มหาชน)', contact: 'คุณมานะ', email: 'mana@siamsteel.com', phone: '02-111-2222', creditTerm: 30, kpiPrice: 85, kpiDelivery: 90, kpiQuality: 92 },
  { id: 'S002', code: 'S002', name: 'บริษัท โชนัน เพรส พาร์ท จำกัด', contact: 'คุณทานากะ', email: 'tanaka@shonanpress.com', phone: '038-999-888', creditTerm: 60, kpiPrice: 90, kpiDelivery: 96, kpiQuality: 95 },
  { id: 'S003', code: 'S003', name: 'บริษัท ไทยทูล แอนด์ ดาย จำกัด', contact: 'คุณวีระ', email: 'weera@thaitool.co.th', phone: '02-333-4444', creditTerm: 45, kpiPrice: 75, kpiDelivery: 82, kpiQuality: 85 },
  { id: 'S004', code: 'S004', name: 'บริษัท เอเชีย คอนซูมเมเบิ้ล จำกัด', contact: 'คุณกนก', email: 'kanok@asiaconsumables.com', phone: '02-555-6666', creditTerm: 15, kpiPrice: 95, kpiDelivery: 88, kpiQuality: 90 },
  { id: 'S005', code: 'S005', name: 'บริษัท นิปปอน ออโตโมทีฟ ซัพพลาย', contact: 'Mr. Sato', email: 'sato@nippon-auto.jp', phone: '02-777-8888', creditTerm: 90, kpiPrice: 80, kpiDelivery: 98, kpiQuality: 97 }
];

const SEED_PRS = [
  {
    prNumber: 'PR-2026-001',
    requestorId: 'D001',
    requestorName: 'นายประเสริฐ ดีเลิศ',
    department: 'ฝ่ายผลิต A',
    status: 'Approved', // Pending, Approved, Rejected, Processed
    dateCreated: '2026-06-15T09:00:00Z',
    items: [
      { id: 'pr-item-1', name: 'แม่พิมพ์ปั๊มขึ้นรูป Steel Die-A', qty: 2, unit: 'Set', estUnitPrice: 150000, category: 'Asset' },
      { id: 'pr-item-2', name: 'น้ำมันหล่อลื่นไฮดรอลิก Shell Tellus', qty: 10, unit: 'Drum', estUnitPrice: 4500, category: 'Consumables' },
      { id: 'pr-item-3', name: 'หัวเจียรคาร์ไบด์ 6mm', qty: 50, unit: 'Pcs', estUnitPrice: 450, category: 'Consumables' }
    ]
  },
  {
    prNumber: 'PR-2026-002',
    requestorId: 'D002',
    requestorName: 'นางวันดี มีสุข',
    department: 'ฝ่ายผลิต B',
    status: 'Approved',
    dateCreated: '2026-06-18T10:30:00Z',
    items: [
      { id: 'pr-item-4', name: 'เครื่องสแกนบาร์โค้ดไร้สาย Zebra', qty: 5, unit: 'Unit', estUnitPrice: 8500, category: 'Asset' },
      { id: 'pr-item-5', name: 'เทปกาวใสปิดกล่อง 2 นิ้ว', qty: 100, unit: 'Roll', estUnitPrice: 35, category: 'Consumables' }
    ]
  },
  {
    prNumber: 'PR-2026-003',
    requestorId: 'D001',
    requestorName: 'นายประเสริฐ ดีเลิศ',
    department: 'ฝ่ายผลิต A',
    status: 'Pending',
    dateCreated: '2026-06-29T14:20:00Z',
    items: [
      { id: 'pr-item-6', name: 'โต๊ะทำงานช่างสแตนเลส Heavy Duty', qty: 3, unit: 'Unit', estUnitPrice: 12000, category: 'Asset' },
      { id: 'pr-item-7', name: 'ถุงมือผ้าถักหนาพิเศษ', qty: 500, unit: 'Pair', estUnitPrice: 12, category: 'Consumables' }
    ]
  }
];

const SEED_POS = [
  {
    poNumber: 'PO-2026-001',
    supplierId: 'S002',
    supplierName: 'บริษัท โชนัน เพรส พาร์ท จำกัด',
    createdBy: 'นายสมชาย ใจดี',
    dateCreated: '2026-06-20T08:30:00Z',
    category: 'Asset', // separated category
    status: 'Delivering', // Approved (or Send Email), Delivering, Received, Cancelled
    items: [
      {
        name: 'แม่พิมพ์ปั๊มขึ้นรูป Steel Die-A',
        qty: 2,
        unit: 'Set',
        unitPrice: 145000,
        discountType: 'percent',
        discountVal: 2,
        shipping: 2000,
        wht: 3,
        deposit: 10,
        creditTerm: 60,
        prNumber: 'PR-2026-001',
        requestorName: 'นายประเสริฐ ดีเลิศ',
        department: 'ฝ่ายผลิต A'
      }
    ],
    approvalWorkflow: {
      chief: { approved: true, date: '2026-06-20T10:00:00Z', name: 'นางสาวสมศรี สวยงาม' },
      manager: { approved: true, date: '2026-06-20T11:00:00Z', name: 'นายวิชัย รวยดี' },
      director: { approved: true, date: '2026-06-20T13:30:00Z', name: 'MD. Takahashi' }
    },
    costDown: 10000 // (150000*2) - (145000*2)
  },
  {
    poNumber: 'PO-2026-002',
    supplierId: 'S004',
    supplierName: 'บริษัท เอเชีย คอนซูมเมเบิ้ล จำกัด',
    createdBy: 'นายสมชาย ใจดี',
    dateCreated: '2026-06-22T09:15:00Z',
    category: 'Consumables',
    status: 'Received',
    items: [
      {
        name: 'น้ำมันหล่อลื่นไฮดรอลิก Shell Tellus',
        qty: 10,
        unit: 'Drum',
        unitPrice: 4200,
        discountType: 'fixed',
        discountVal: 1000, // total 1000 discount
        shipping: 500,
        wht: 3,
        deposit: 0,
        creditTerm: 15,
        prNumber: 'PR-2026-001',
        requestorName: 'นายประเสริฐ ดีเลิศ',
        department: 'ฝ่ายผลิต A'
      }
    ],
    approvalWorkflow: {
      chief: { approved: true, date: '2026-06-22T10:15:00Z', name: 'นางสาวสมศรี สวยงาม' },
      manager: { approved: true, date: '2026-06-22T11:30:00Z', name: 'นายวิชัย รวยดี' },
      director: { approved: true, date: '2026-06-22T14:00:00Z', name: 'MD. Takahashi' }
    },
    costDown: 3000
  }
];

const SEED_RECEIVING = [
  {
    id: 'RCV-001',
    poNumber: 'PO-2026-002',
    dateReceived: '2026-06-25T11:20:00Z',
    receiverName: 'สโตร์สมหมาย',
    items: [
      {
        name: 'น้ำมันหล่อลื่นไฮดรอลิก Shell Tellus',
        qtyOrdered: 10,
        qtyReceived: 10,
        qtyDamaged: 0,
        prNumber: 'PR-2026-001',
        requestorName: 'นายประเสริฐ ดีเลิศ',
        department: 'ฝ่ายผลิต A'
      }
    ],
    digitalSignOff: { signed: true, date: '2026-06-25T11:30:00Z', name: 'นายประเสริฐ ดีเลิศ' }
  }
];

const SEED_CLAIMS = [];

class MockDatabase {
  constructor() {
    this.init();
  }

  init() {
    let raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const initialDb = {
        users: SEED_USERS,
        suppliers: SEED_SUPPLIERS,
        prs: SEED_PRS,
        pos: SEED_POS,
        receiving: SEED_RECEIVING,
        claims: SEED_CLAIMS,
        otpRequests: []
      };
      this.save(initialDb);
    }
  }

  getData() {
    return JSON.parse(localStorage.getItem(DB_KEY));
  }

  save(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  }

  // Auth Operations
  getUser(empId) {
    const db = this.getData();
    return db.users.find(u => u.empId.toLowerCase() === empId.toLowerCase());
  }

  updateUserPassword(empId, newPassword) {
    const db = this.getData();
    const user = db.users.find(u => u.empId.toLowerCase() === empId.toLowerCase());
    if (user) {
      user.password = newPassword;
      user.needsPasswordChange = false;
      this.save(db);
      return true;
    }
    return false;
  }

  createOTP(empId) {
    const db = this.getData();
    const user = db.users.find(u => u.empId.toLowerCase() === empId.toLowerCase());
    if (!user) return null;

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = Date.now() + 5 * 60 * 1000; // 5 minutes

    db.otpRequests = db.otpRequests.filter(r => r.empId !== empId); // clear old ones
    db.otpRequests.push({ empId, otp, expiry });
    this.save(db);

    console.log(`[SIMULATED EMAIL] OTP for ${user.name} (${user.email}): ${otp}`);
    return { otp, email: user.email };
  }

  verifyOTP(empId, otp, newPassword) {
    const db = this.getData();
    const request = db.otpRequests.find(r => r.empId.toLowerCase() === empId.toLowerCase() && r.otp === otp);
    if (!request) return { success: false, msg: 'รหัส OTP ไม่ถูกต้อง' };
    if (Date.now() > request.expiry) return { success: false, msg: 'รหัส OTP หมดอายุแล้ว' };

    // Update password
    const user = db.users.find(u => u.empId.toLowerCase() === empId.toLowerCase());
    if (user) {
      user.password = newPassword;
      user.needsPasswordChange = false;
      // remove OTP request
      db.otpRequests = db.otpRequests.filter(r => r.empId !== empId);
      this.save(db);
      return { success: true };
    }
    return { success: false, msg: 'ไม่พบผู้ใช้นี้' };
  }

  // Suppliers CRUD
  getSuppliers() {
    return this.getData().suppliers;
  }

  saveSupplier(supplier) {
    const db = this.getData();
    if (supplier.id) {
      const idx = db.suppliers.findIndex(s => s.id === supplier.id);
      if (idx !== -1) {
        db.suppliers[idx] = { ...db.suppliers[idx], ...supplier };
      }
    } else {
      supplier.id = 'S' + String(db.suppliers.length + 1).padStart(3, '0');
      supplier.code = supplier.id;
      // default KPIs for new supplier
      supplier.kpiPrice = supplier.kpiPrice || 80;
      supplier.kpiDelivery = supplier.kpiDelivery || 80;
      supplier.kpiQuality = supplier.kpiQuality || 80;
      db.suppliers.push(supplier);
    }
    this.save(db);
    return supplier;
  }

  deleteSupplier(id) {
    const db = this.getData();
    db.suppliers = db.suppliers.filter(s => s.id !== id);
    this.save(db);
  }

  importSuppliers(list) {
    const db = this.getData();
    list.forEach(item => {
      // Find duplicate by name or code
      const dupIdx = db.suppliers.findIndex(s => s.name === item.name || s.code === item.code);
      if (dupIdx !== -1) {
        db.suppliers[dupIdx] = { ...db.suppliers[dupIdx], ...item };
      } else {
        const id = 'S' + String(db.suppliers.length + 1).padStart(3, '0');
        db.suppliers.push({
          id,
          code: item.code || id,
          name: item.name,
          contact: item.contact || '-',
          email: item.email || '-',
          phone: item.phone || '-',
          creditTerm: Number(item.creditTerm) || 30,
          kpiPrice: Number(item.kpiPrice) || 80,
          kpiDelivery: Number(item.kpiDelivery) || 80,
          kpiQuality: Number(item.kpiQuality) || 80
        });
      }
    });
    this.save(db);
  }

  // PR CRUD
  getPRs() {
    return this.getData().prs;
  }

  savePR(pr) {
    const db = this.getData();
    if (pr.prNumber) {
      const idx = db.prs.findIndex(p => p.prNumber === pr.prNumber);
      if (idx !== -1) {
        db.prs[idx] = { ...db.prs[idx], ...pr };
      }
    } else {
      const runningNum = String(db.prs.length + 1).padStart(3, '0');
      pr.prNumber = `PR-2026-${runningNum}`;
      pr.dateCreated = new Date().toISOString();
      db.prs.push(pr);
    }
    this.save(db);
    return pr;
  }

  deletePR(prNumber) {
    const db = this.getData();
    db.prs = db.prs.filter(p => p.prNumber !== prNumber);
    this.save(db);
  }

  approvePR(prNumber, isApproved, reviewerName) {
    const db = this.getData();
    const pr = db.prs.find(p => p.prNumber === prNumber);
    if (pr) {
      pr.status = isApproved ? 'Approved' : 'Rejected';
      pr.approver = reviewerName;
      this.save(db);
      return true;
    }
    return false;
  }

  // Smart PO Grouping Engine & PO CRUD
  getPOs() {
    return this.getData().pos;
  }

  /**
   * Smart PO Rules implementation
   * Takes list of compared items selected for buy, e.g.:
   * [
   *   {
   *     prNumber: 'PR-2026-001',
   *     prItemId: 'pr-item-1',
   *     name: 'แม่พิมพ์ปั๊มขึ้นรูป Steel Die-A',
   *     qty: 2,
   *     unit: 'Set',
   *     category: 'Asset',
   *     requestorName: 'นายประเสริฐ ดีเลิศ',
   *     department: 'ฝ่ายผลิต A',
   *     estUnitPrice: 150000,
   *     // Procurement inputs:
   *     supplierId: 'S002',
   *     unitPrice: 145000,
   *     discountType: 'percent',
   *     discountVal: 2,
   *     shipping: 2000,
   *     wht: 3,
   *     deposit: 10,
   *     creditTerm: 60
   *   }, ...
   * ]
   */
  generateSmartPOs(items, officerName) {
    const db = this.getData();
    const poList = [];

    // Group items by SupplierId
    const supplierGroups = {};
    items.forEach(item => {
      if (!supplierGroups[item.supplierId]) {
        supplierGroups[item.supplierId] = [];
      }
      supplierGroups[item.supplierId].push(item);
    });

    // For each supplier group, split by Accounting Category
    Object.keys(supplierGroups).forEach(supplierId => {
      const supplierItems = supplierGroups[supplierId];
      const supplier = db.suppliers.find(s => s.id === supplierId);
      const supplierName = supplier ? supplier.name : 'Unknown Supplier';

      const categoryGroups = {};
      supplierItems.forEach(item => {
        const cat = item.category || 'Consumables';
        if (!categoryGroups[cat]) {
          categoryGroups[cat] = [];
        }
        categoryGroups[cat].push(item);
      });

      // Generate a PO for each category group
      Object.keys(categoryGroups).forEach(category => {
        const groupItems = categoryGroups[category];
        const poNumSeed = db.pos.length + poList.length + 1;
        const poNumber = `PO-2026-${String(poNumSeed).padStart(3, '0')}`;

        // Compute aggregate variables
        let totalCostDown = 0;
        const lineItems = groupItems.map(gi => {
          // calculate cost down per line item: (estPrice - finalPrice) * qty
          // finalPrice calculation
          let itemDiscount = 0;
          if (gi.discountType === 'percent') {
            itemDiscount = (gi.unitPrice * (Number(gi.discountVal) || 0)) / 100;
          } else if (gi.discountType === 'fixed') {
            itemDiscount = (Number(gi.discountVal) || 0) / gi.qty; // distribute discount over items
          }
          const finalPricePerUnit = gi.unitPrice - itemDiscount;
          const costDown = (gi.estUnitPrice - finalPricePerUnit) * gi.qty;
          totalCostDown += costDown;

          // return PO line item preserving internal metadata
          return {
            name: gi.name,
            qty: gi.qty,
            unit: gi.unit,
            unitPrice: gi.unitPrice,
            discountType: gi.discountType,
            discountVal: gi.discountVal,
            shipping: gi.shipping,
            wht: gi.wht,
            deposit: gi.deposit,
            creditTerm: gi.creditTerm,
            prNumber: gi.prNumber,             // metadata
            requestorName: gi.requestorName,   // metadata
            department: gi.department          // metadata
          };
        });

        const newPO = {
          poNumber,
          supplierId,
          supplierName,
          createdBy: officerName,
          dateCreated: new Date().toISOString(),
          category,
          status: 'Approved', // Approved - pending workflow approvals, then becomes 'Delivering' once fully signed.
          items: lineItems,
          approvalWorkflow: {
            chief: { approved: false, date: null, name: '' },
            manager: { approved: false, date: null, name: '' },
            director: { approved: false, date: null, name: '' }
          },
          costDown: totalCostDown
        };

        poList.push(newPO);
      });
    });

    // Save newly generated POs
    db.pos.push(...poList);

    // Update PR item statuses in database so they are marked as processed
    items.forEach(gi => {
      const pr = db.prs.find(p => p.prNumber === gi.prNumber);
      if (pr) {
        // If all items are processed, update PR status to 'Processed'
        // For mockup simplicity, let's mark PR status as 'Processed'
        pr.status = 'Processed';
      }
    });

    this.save(db);
    return poList;
  }

  savePO(po) {
    const db = this.getData();
    const idx = db.pos.findIndex(p => p.poNumber === po.poNumber);
    if (idx !== -1) {
      db.pos[idx] = { ...db.pos[idx], ...po };
      this.save(db);
      return true;
    }
    return false;
  }

  deletePO(poNumber) {
    const db = this.getData();
    db.pos = db.pos.filter(p => p.poNumber !== poNumber);
    this.save(db);
  }

  approvePO(poNumber, role, approverName) {
    const db = this.getData();
    const po = db.pos.find(p => p.poNumber === poNumber);
    if (!po) return false;

    if (role === 'chief') {
      po.approvalWorkflow.chief = { approved: true, date: new Date().toISOString(), name: approverName };
    } else if (role === 'manager') {
      po.approvalWorkflow.manager = { approved: true, date: new Date().toISOString(), name: approverName };
    } else if (role === 'chief-director' || role === 'executive' || role === 'manager' /* MD simulation */) {
      // Allow manager or custom executive role to sign final director signature
      po.approvalWorkflow.director = { approved: true, date: new Date().toISOString(), name: approverName || 'MD. Takahashi' };
    }

    // Check if fully approved
    const workflow = po.approvalWorkflow;
    if (workflow.chief.approved && workflow.manager.approved && workflow.director.approved) {
      po.status = 'Delivering'; // advances state
      this.triggerPOEmailSimulation(po);
    }

    this.save(db);
    return true;
  }

  triggerPOEmailSimulation(po) {
    console.log(`[SIMULATED EMAIL] Sending Purchase Order ${po.poNumber} to Supplier ID ${po.supplierId}. Attachment: ${po.poNumber}.pdf`);
  }

  // Warehouse Receiving & Claims
  getReceivingLogs() {
    return this.getData().receiving;
  }

  receivePO(poNumber, itemsReceived, receiverName) {
    const db = this.getData();
    const po = db.pos.find(p => p.poNumber === poNumber);
    if (!po) return null;

    const rcvNumSeed = db.receiving.length + 1;
    const rcvId = `RCV-${String(rcvNumSeed).padStart(3, '0')}`;

    const rcvItems = itemsReceived.map(ir => {
      // find item in PO to link metadata
      const poItem = po.items.find(pi => pi.name === ir.name);
      return {
        name: ir.name,
        qtyOrdered: ir.qtyOrdered,
        qtyReceived: ir.qtyReceived,
        qtyDamaged: ir.qtyDamaged,
        prNumber: poItem ? poItem.prNumber : '',
        requestorName: poItem ? poItem.requestorName : '',
        department: poItem ? poItem.department : ''
      };
    });

    const newRcv = {
      id: rcvId,
      poNumber,
      dateReceived: new Date().toISOString(),
      receiverName,
      items: rcvItems,
      digitalSignOff: { signed: false, date: null, name: '' }
    };

    db.receiving.push(newRcv);

    // Update PO status
    // If all items received completely, status = 'Received'
    const totalOrdered = rcvItems.reduce((acc, i) => acc + i.qtyOrdered, 0);
    const totalReceived = rcvItems.reduce((acc, i) => acc + i.qtyReceived, 0);

    if (totalReceived >= totalOrdered) {
      po.status = 'Received';
    }

    // Trigger Notification simulation to Requesters
    rcvItems.forEach(item => {
      console.log(`[SIMULATED NOTIFICATION] Sent to ${item.requestorName} (${item.department}): สินค้า "${item.name}" จาก PR ${item.prNumber} มาถึงสโตร์แล้ว กรุณามารับและสแกน QR Code เพื่อรับของ`);
    });

    // Check if there are damaged items -> automatically create Claims
    rcvItems.forEach(item => {
      if (item.qtyDamaged > 0) {
        const claimNumSeed = db.claims.length + 1;
        const claimId = `CLM-${String(claimNumSeed).padStart(3, '0')}`;
        const supplier = db.suppliers.find(s => s.id === po.supplierId);

        const newClaim = {
          id: claimId,
          poNumber,
          supplierName: po.supplierName,
          supplierEmail: supplier ? supplier.email : 'sales@supplier.com',
          itemName: item.name,
          qtyDamaged: item.qtyDamaged,
          photo: null, // to be uploaded
          status: 'Pending Claim', // Pending Claim, Supplier Actioned, Completed
          dateCreated: new Date().toISOString()
        };
        db.claims.push(newClaim);
        console.log(`[SIMULATED EMAIL] Claims report auto-sent to ${newClaim.supplierEmail} for ${newClaim.qtyDamaged} units of ${newClaim.itemName} due to damage.`);
      }
    });

    this.save(db);
    return newRcv;
  }

  signOffReceiving(rcvId, requesterName) {
    const db = this.getData();
    const rcv = db.receiving.find(r => r.id === rcvId);
    if (rcv) {
      rcv.digitalSignOff = {
        signed: true,
        date: new Date().toISOString(),
        name: requesterName
      };
      this.save(db);
      return true;
    }
    return false;
  }

  getClaims() {
    return this.getData().claims;
  }

  updateClaimPhoto(claimId, photoBase64) {
    const db = this.getData();
    const claim = db.claims.find(c => c.id === claimId);
    if (claim) {
      claim.photo = photoBase64;
      this.save(db);
      console.log(`[SIMULATED EMAIL] Claim ${claim.id} updated with damage photo and re-sent to supplier.`);
      return true;
    }
    return false;
  }

  updateClaimStatus(claimId, status) {
    const db = this.getData();
    const claim = db.claims.find(c => c.id === claimId);
    if (claim) {
      claim.status = status;
      this.save(db);
      return true;
    }
    return false;
  }
}

// Export database class globally for convenience in our ES5/ES6 style SPA
window.db = new MockDatabase();
console.log('Shonan Procurement Mock Database Initialized!');

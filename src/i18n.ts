import { Language, MedicineCategory, PageId, PaymentMethod, UserRole } from './types';

export interface Translations {
  appName: string;
  appTagline: string;
  nav: Record<PageId, string>;
  common: {
    search: string;
    add: string;
    edit: string;
    delete: string;
    save: string;
    cancel: string;
    confirm: string;
    close: string;
    actions: string;
    status: string;
    active: string;
    inactive: string;
    all: string;
    yes: string;
    no: string;
    loading: string;
    noResults: string;
    resetFilters: string;
    total: string;
    date: string;
    notes: string;
    logout: string;
    resetDemoData: string;
    resetDemoConfirm: string;
    currencySymbol: string;
    units: string;
    daysLeft: string;
    expiredDaysAgo: string;
    today: string;
    exportCsv: string;
    printReceipt: string;
    requiredField: string;
  };
  categories: Record<MedicineCategory, string>;
  roles: Record<UserRole, string>;
  paymentMethods: Record<PaymentMethod, string>;
  login: {
    title: string;
    subtitle: string;
    username: string;
    password: string;
    signIn: string;
    demoCredentials: string;
    fillDemo: string;
    invalidCredentials: string;
    inactiveAccount: string;
    welcomeBack: string;
    feature1: string;
    feature2: string;
    feature3: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    todaySales: string;
    totalStock: string;
    activeAlerts: string;
    monthlyProfit: string;
    salesCountLabel: string;
    skuCountLabel: string;
    criticalLabel: string;
    marginLabel: string;
    revenueChartTitle: string;
    revenueChartSubtitle: string;
    dailyView: string;
    monthlyView: string;
    revenueLegend: string;
    profitLegend: string;
    recentAlertsTitle: string;
    viewAllAlerts: string;
    recentSalesTitle: string;
    goToPos: string;
    noAlerts: string;
    receipt: string;
    cashier: string;
    amount: string;
    payment: string;
    expiredStockValue: string;
    recoveredRefunds: string;
    finalizedExpiryLosses: string;
    potentialLossNote: string;
    refundOpsCount: string;
    netAfterCompensation: string;
    manageExpired: string;
  };
  medicines: {
    title: string;
    subtitle: string;
    addMedicine: string;
    editMedicine: string;
    searchPlaceholder: string;
    barcode: string;
    name: string;
    activeIngredient: string;
    dosageForm: string;
    manufacturer: string;
    category: string;
    purchasePrice: string;
    salePrice: string;
    stock: string;
    minStock: string;
    prescription: string;
    rxRequired: string;
    otc: string;
    shelf: string;
    initialBatchQty: string;
    initialBatchNo: string;
    initialExpiry: string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: string;
    savedSuccess: string;
    deletedSuccess: string;
    dosage: string;
    form: string;
    duplicateBarcode: string;
    duplicateNameDosage: string;
    invalidPrice: string;
    availabilityStatus: string;
    statusInStock: string;
    statusLowStock: string;
    statusOutOfStock: string;
    viewHistory: string;
    expiredUnitsNote: string;
  };
  stock: {
    title: string;
    subtitle: string;
    addEntry: string;
    batchNumber: string;
    medicine: string;
    expiryDate: string;
    quantity: string;
    remaining: string;
    remainingLabel: string;
    originalLabel: string;
    supplier: string;
    entryDate: string;
    unitCost: string;
    filterAll: string;
    filterHealthy: string;
    filterExpiring: string;
    filterLowStock: string;
    filterOutOfStock: string;
    filterExpired: string;
    statusValid: string;
    statusHealthy: string;
    statusExpiring: string;
    statusLowStock: string;
    statusExpired: string;
    statusExpiredBlocked: string;
    statusDepleted: string;
    statusOutOfStock: string;
    entrySuccess: string;
    removeBatchConfirm: string;
    batchRemoved: string;
    selectMedicine: string;
    selectSupplier: string;
    searchPlaceholder: string;
    searchMedicinePlaceholder: string;
    selectedMedicineDetails: string;
    changeMedicine: string;
    medicineNotFound: string;
    addNewMedicineBtn: string;
    barcodeScannerHint: string;
    updateSalePrice: string;
    newSalePrice: string;
    confirmSalePriceChange: string;
    salePriceUpdatedNotice: string;
    salePriceConfirmedTag: string;
    validationSelectMedicine: string;
    validationBatchRequired: string;
    validationInvalidQty: string;
    validationInvalidRemainingQty: string;
    validationNegativePrice: string;
    validationInvalidSalePrice: string;
    validationConfirmSalePrice: string;
    validationExpiredDate: string;
    batchSalePrice: string;
    previousBatchSuggested: string;
    olderBatchesUnchangedHint: string;
    batchPricingModeTitle: string;
    batchPricingModeDesc: string;
    batchPricingModeOn: string;
    batchPricingModeOff: string;
    lowBatchThresholdLabel: string;
    editBatchTitle: string;
    editBatchHint: string;
    batchUpdated: string;
    legendTitle: string;
    legacyPriceNote: string;
    latestBatchRef: string;
    historicalBatchLocked: string;
    activeInventoryTab: string;
    archivedBatchesTab: string;
    archivedSubtitle: string;
    archiveFilterAll: string;
    archiveFilterSoldOut: string;
    archiveFilterExpiredSettled: string;
    archivedStatusDepleted: string;
    archivedStatusSettled: string;
    soldQtyLabel: string;
    returnedDisposedLabel: string;
    archivedAtLabel: string;
    outOfStockMedicinesTitle: string;
    medicineAvailability: string;
    totalSellableShort: string;
    batchArchivedToast: string;
    batchReactivatedToast: string;
    noArchivedBatches: string;
    viewMedicineHistory: string;
  };
  pos: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    cartTitle: string;
    emptyCart: string;
    emptyCartHint: string;
    addToCart: string;
    outOfStock: string;
    viewAlternatives: string;
    inStock: string;
    customerName: string;
    walkInCustomer: string;
    prescriptionNo: string;
    discount: string;
    paymentMethod: string;
    subtotal: string;
    discountAmount: string;
    grandTotal: string;
    completeSale: string;
    clearCart: string;
    saleSuccessTitle: string;
    saleSuccessDesc: string;
    receiptNumber: string;
    fefoNotice: string;
    insufficientStock: string;
    expiredOnlyWarning: string;
    substitutedTag: string;
    barcodeNotFound: string;
    multiBatchBreakdown: string;
    batchPriceRange: string;
    batchLabel: string;
  };
  suppliers: {
    title: string;
    subtitle: string;
    addSupplier: string;
    editSupplier: string;
    name: string;
    contactPerson: string;
    phone: string;
    email: string;
    city: string;
    taxId: string;
    categories: string;
    lastOrder: string;
    recordOrder: string;
    orderRecorded: string;
    savedSuccess: string;
    deletedSuccess: string;
    deleteConfirm: string;
  };
  alerts: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterLowStock: string;
    filterExpiry: string;
    lowStockTitle: string;
    expiryTitle: string;
    criticalOutOfStock: string;
    belowMinimum: string;
    alreadyExpired: string;
    expiringSoon: string;
    currentStock: string;
    minThreshold: string;
    restockAction: string;
    checkAlternatives: string;
    allClearTitle: string;
    allClearDesc: string;
    batchInfo: string;
  };
  alternatives: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    warningTitle: string;
    warningBody: string;
    confirmCheckbox: string;
    pharmacistConfirmedBadge: string;
    originalMedicine: string;
    equivalentGroup: string;
    availableAlternatives: string;
    priceDiff: string;
    addSubstituteToCart: string;
    confirmationRequiredToast: string;
    addedToCartToast: string;
    noEquivalents: string;
    sameActiveIngredient: string;
  };
  reports: {
    title: string;
    subtitle: string;
    dailyTab: string;
    monthlyTab: string;
    totalRevenue: string;
    totalCost: string;
    netProfit: string;
    grossSalesProfit: string;
    expiryLosses: string;
    recoveredRefunds: string;
    adjustedNetProfit: string;
    potentialExpiryValue: string;
    profitMargin: string;
    totalTransactions: string;
    avgBasket: string;
    chartTitleDaily: string;
    chartTitleMonthly: string;
    topMedicinesTitle: string;
    salesHistoryTitle: string;
    expiryHistoryTitle: string;
    qtySold: string;
    revenue: string;
    profit: string;
    csvExported: string;
    periodNetProfitNote: string;
    customTab: string;
    allTimeTab: string;
    startDate: string;
    endDate: string;
    bestSellingTitle: string;
    mostProfitableTitle: string;
    medicinePerformanceTitle: string;
    medicinePerformanceSubtitle: string;
    searchMedicinePlaceholder: string;
    purchasedQty: string;
    netSoldQty: string;
    sellableStock: string;
    cogs: string;
    grossProfit: string;
    expiredLoss: string;
    supplierRefunds: string;
    batchBreakdownTitle: string;
    customerReturned: string;
    supplierReturned: string;
    disposed: string;
    currentQty: string;
    customerReturnAction: string;
    customerReturnsTitle: string;
    openFullHistory: string;
    legacyUnlinkedBatch: string;
  };
  history: {
    title: string;
    subtitle: string;
    tabActiveBatches: string;
    tabArchivedBatches: string;
    tabExpiredBatches: string;
    tabSalesHistory: string;
    tabMovements: string;
    noActiveBatches: string;
    noArchivedBatches: string;
    noExpiredBatches: string;
    noSalesHistory: string;
    noMovements: string;
    movementIntake: string;
    movementSale: string;
    movementCustomerReturn: string;
    movementSupplierReturn: string;
    movementDisposal: string;
    movementAdjustment: string;
    movementType: string;
    qtyDelta: string;
    referenceNo: string;
    actor: string;
    reason: string;
    customerReturnTitle: string;
    customerReturnSubtitle: string;
    selectBatch: string;
    returnQty: string;
    maxReturnableHint: string;
    refundToCustomer: string;
    returnReason: string;
    returnDate: string;
    confirmReturnBtn: string;
    returnSuccess: string;
    returnReactivatedSuccess: string;
    validationBatchExpired: string;
    validationExceedsReturnable: string;
    validationInvalidQty: string;
    validationReasonRequired: string;
    validationDateRequired: string;
    validationDuplicate: string;
    customerReturnReasons: string[];
  };
  expired: {
    title: string;
    subtitle: string;
    prototypeDisclaimer: string;
    pharmacistOnlyBanner: string;
    potentialLossCard: string;
    potentialLossHint: string;
    recoveredRefundsCard: string;
    recoveredRefundsHint: string;
    finalizedLossCard: string;
    finalizedLossHint: string;
    activeExpiredCard: string;
    activeExpiredHint: string;
    searchPlaceholder: string;
    filterActive: string;
    filterAll: string;
    filterSettled: string;
    medicine: string;
    barcode: string;
    batchNumber: string;
    supplier: string;
    expiryDate: string;
    remainingExpiredQty: string;
    purchasePrice: string;
    potentialLoss: string;
    processedSummary: string;
    returnedQtyTag: string;
    disposedQtyTag: string;
    statusActiveExpired: string;
    statusPartiallyProcessed: string;
    statusSettled: string;
    returnToSupplier: string;
    recordDisposal: string;
    settledLabel: string;
    pharmacistOnlyShort: string;
    returnModalTitle: string;
    returnModalSubtitle: string;
    disposalModalTitle: string;
    disposalModalSubtitle: string;
    disposalConfirmTitle: string;
    disposalConfirmDesc: string;
    disposalConfirmCheckbox: string;
    operationQty: string;
    maxQtyHint: string;
    reasonLabel: string;
    reasonPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    returnDate: string;
    disposalDate: string;
    actualRefundAmount: string;
    maxRefundHint: string;
    originalPurchaseCost: string;
    supplierCompensation: string;
    finalizedLossPreview: string;
    proceedToConfirm: string;
    confirmDisposalAction: string;
    confirmReturnAction: string;
    backToEdit: string;
    returnReasons: string[];
    disposalReasons: string[];
    validationInvalidQty: string;
    validationExceedsRemaining: string;
    validationNegativeRefund: string;
    validationRefundExceedsCost: string;
    validationReasonRequired: string;
    validationDateRequired: string;
    validationConfirmRequired: string;
    validationDuplicateOp: string;
    validationPharmacistOnly: string;
    validationAlreadySettled: string;
    returnSuccess: string;
    disposalSuccess: string;
    noExpiredBatches: string;
    noExpiredBatchesHint: string;
    historyTitle: string;
    historySubtitle: string;
    filterAllOps: string;
    filterReturns: string;
    filterDisposals: string;
    referenceNo: string;
    operationType: string;
    typeReturn: string;
    typeDisposal: string;
    qty: string;
    originalCost: string;
    refundAmount: string;
    actualLoss: string;
    performedBy: string;
    operationDate: string;
    noOperations: string;
    manageExpiredAction: string;
  };
  users: {
    title: string;
    subtitle: string;
    addUser: string;
    editUser: string;
    fullName: string;
    username: string;
    password: string;
    role: string;
    licenseNo: string;
    email: string;
    phone: string;
    shift: string;
    lastLogin: string;
    pharmacistPerms: string;
    staffPerms: string;
    savedSuccess: string;
    deletedSuccess: string;
    cannotDeleteSelf: string;
    usernameExists: string;
    currentUserLabel: string;
  };
}

export const translations: Record<Language, Translations> = {
  tr: {
    appName: 'Akıllı Eczane',
    appTagline: 'Eczane Stok ve Satış Sistemi',
    nav: {
      dashboard: 'Genel Bakış',
      medicines: 'İlaçlar',
      stock: 'Stok Yönetimi',
      expired: 'Miadı Dolanlar',
      pos: 'Satış Yap',
      suppliers: 'Tedarikçiler',
      alerts: 'Uyarılar',
      alternatives: 'Muadil İlaçlar',
      reports: 'Raporlar',
      users: 'Kullanıcılar',
    },
    common: {
      search: 'Ara',
      add: 'Ekle',
      edit: 'Düzenle',
      delete: 'Sil',
      save: 'Kaydet',
      cancel: 'İptal',
      confirm: 'Onayla',
      close: 'Kapat',
      actions: 'İşlemler',
      status: 'Durum',
      active: 'Aktif',
      inactive: 'Pasif',
      all: 'Tümü',
      yes: 'Evet',
      no: 'Hayır',
      loading: 'Yükleniyor...',
      noResults: 'Arama kriterlerine uygun kayıt bulunamadı.',
      resetFilters: 'Filtreleri Temizle',
      total: 'Toplam',
      date: 'Tarih',
      notes: 'Notlar',
      logout: 'Çıkış Yap',
      resetDemoData: 'Demo Verileri Sıfırla',
      resetDemoConfirm: 'Tüm değişiklikler sıfırlanıp başlangıç demo verilerine dönülsün mü?',
      currencySymbol: '₺',
      units: 'kutu',
      daysLeft: 'gün kaldı',
      expiredDaysAgo: 'gün önce doldu',
      today: 'Bugün',
      exportCsv: 'CSV İndir',
      printReceipt: 'Fiş Yazdır',
      requiredField: 'Bu alan zorunludur',
    },
    categories: {
      analgesic: 'Ağrı Kesici & Ateş Düşürücü',
      antibiotic: 'Antibiyotik',
      cardiovascular: 'Kardiyovasküler',
      gastrointestinal: 'Mide & Sindirim',
      respiratory: 'Solunum Sistemi',
      vitamin: 'Vitamin & Takviye',
    },
    roles: {
      pharmacist: 'Sorumlu Eczacı',
      staff: 'Eczane Teknisyeni / Kalfa',
    },
    paymentMethods: {
      cash: 'Nakit',
      card: 'Kredi Kartı',
      sgk: 'SGK Katkı Payı',
    },
    login: {
      title: 'Giriş Yap',
      subtitle: 'Eczane stok, parti takibi ve satış paneline erişmek için oturum açın.',
      username: 'Kullanıcı Adı',
      password: 'Şifre',
      signIn: 'Sisteme Giriş Yap',
      demoCredentials: 'Demo Giriş Bilgileri',
      fillDemo: 'Demo Bilgileri Doldur',
      invalidCredentials: 'Kullanıcı adı veya şifre hatalı.',
      inactiveAccount: 'Bu kullanıcı hesabı pasif durumdadır.',
      welcomeBack: 'Hoş geldiniz',
      feature1: 'FEFO (İlk Biten İlk Çıkar) tabanlı otomatik parti ve SKT takibi',
      feature2: 'Etken madde eşleşmeli ve eczacı onaylı muadil ilaç yönlendirmesi',
      feature3: 'Anlık stok düşümü, günlük/aylık kâr analizi ve CSV raporlama',
    },
    dashboard: {
      title: 'Genel Bakış',
      subtitle: 'Günlük satış performansı, stok sağlığı ve kritik uyarı özeti',
      todaySales: 'Bugünkü Satışlar',
      totalStock: 'Toplam Geçerli Stok',
      activeAlerts: 'Aktif Uyarılar',
      monthlyProfit: 'Aylık Net Kâr',
      salesCountLabel: 'işlem',
      skuCountLabel: 'farklı ilaç',
      criticalLabel: 'kritik stok & SKT',
      marginLabel: 'ortalama marj',
      revenueChartTitle: 'Gelir ve Net Kâr Analizi',
      revenueChartSubtitle: 'Tamamlanan satışlardan hesaplanan gerçek zamanlı finansal performans',
      dailyView: 'Son 7 Gün',
      monthlyView: 'Son 6 Ay',
      revenueLegend: 'Toplam Ciro',
      profitLegend: 'Net Kâr',
      recentAlertsTitle: 'Öncelikli Uyarılar',
      viewAllAlerts: 'Tüm Uyarılar',
      recentSalesTitle: 'Son Satış İşlemleri',
      goToPos: 'Yeni Satış',
      noAlerts: 'Tüm stok seviyeleri ve son kullanma tarihleri normal aralıkta.',
      receipt: 'Fiş No',
      cashier: 'Personel',
      amount: 'Tutar',
      payment: 'Ödeme',
      expiredStockValue: 'Miadı Dolmuş Stok Değeri',
      recoveredRefunds: 'Alınan Tedarikçi İadeleri',
      finalizedExpiryLosses: 'Kesinleşen SKT Zararı',
      potentialLossNote: 'henüz işlenmemiş potansiyel zarar',
      refundOpsCount: 'iade işlemi tahsil edildi',
      netAfterCompensation: 'tazmin sonrası net stok zararı',
      manageExpired: 'Miadı Dolanları Yönet',
    },
    medicines: {
      title: 'İlaçlar',
      subtitle: 'Barkod, etken madde, fiyat ve minimum stok eşik yönetimi',
      addMedicine: 'Yeni İlaç Ekle',
      editMedicine: 'İlaç Bilgilerini Düzenle',
      searchPlaceholder: 'İlaç adı, barkod veya etken madde ile ara...',
      barcode: 'Barkod',
      name: 'İlaç Adı',
      activeIngredient: 'Etken Madde',
      dosageForm: 'Dozaj / Form',
      manufacturer: 'Üretici Firma',
      category: 'Kategori',
      purchasePrice: 'Alış Fiyatı',
      salePrice: 'Satış Fiyatı',
      stock: 'Mevcut Stok',
      minStock: 'Min. Stok',
      prescription: 'Reçete Durumu',
      rxRequired: 'Reçeteli',
      otc: 'Reçetesiz',
      shelf: 'Raf Konumu',
      initialBatchQty: 'Başlangıç Stok Miktarı',
      initialBatchNo: 'İlk Parti Numarası',
      initialExpiry: 'İlk Parti SKT',
      deleteConfirmTitle: 'İlacı Sil',
      deleteConfirmDesc: 'Bu ilacı ve bağlı stok partilerini silmek istediğinize emin misiniz?',
      savedSuccess: 'İlaç bilgileri kaydedildi.',
      deletedSuccess: 'İlaç kaydı silindi.',
      dosage: 'Dozaj',
      form: 'Farmasötik Form',
      duplicateBarcode: 'Bu barkod numarasına sahip bir ilaç zaten kayıtlı.',
      duplicateNameDosage: 'Bu isim ve dozajda bir ilaç kaydı zaten mevcut.',
      invalidPrice: 'Fiyat değerleri negatif olamaz.',
      availabilityStatus: 'Stok Durumu',
      statusInStock: 'Stokta Var',
      statusLowStock: 'Düşük Stok',
      statusOutOfStock: 'Stok Yok',
      viewHistory: 'Geçmiş',
      expiredUnitsNote: 'miatlı',
    },
    stock: {
      title: 'Stok Yönetimi',
      subtitle: 'Parti numarası, son kullanma tarihi (SKT) ve depo giriş takibi',
      addEntry: 'Yeni Stok Girişi',
      batchNumber: 'Parti No',
      medicine: 'İlaç',
      expiryDate: 'Son Kullanma Tarihi',
      quantity: 'Giriş Miktarı',
      remaining: 'Kalan Adet',
      remainingLabel: 'Kalan',
      originalLabel: 'Başlangıç',
      supplier: 'Ecza Deposu',
      entryDate: 'Giriş Tarihi',
      unitCost: 'Birim Maliyet',
      filterAll: 'Tüm Partiler',
      filterHealthy: 'Sağlıklı',
      filterExpiring: 'SKT Yaklaşan (≤90g)',
      filterLowStock: 'Düşük Stok',
      filterOutOfStock: 'Stok Tükendi',
      filterExpired: 'SKT Dolmuş',
      statusValid: 'Uygun',
      statusHealthy: 'Sağlıklı Stok',
      statusExpiring: 'SKT Yaklaşıyor',
      statusLowStock: 'Düşük Stok',
      statusExpired: 'SKT Dolmuş',
      statusExpiredBlocked: 'SKT Dolmuş — Satış Engellendi',
      statusDepleted: 'Tükendi',
      statusOutOfStock: 'Stok Tükendi',
      entrySuccess: 'Stok girişi başarıyla kaydedildi.',
      removeBatchConfirm: 'Bu partiyi stoktan kaldırmak istiyor musunuz?',
      batchRemoved: 'Parti kaydı kaldırıldı.',
      selectMedicine: 'İlaç seçiniz',
      selectSupplier: 'Tedarikçi seçiniz',
      searchPlaceholder: 'İlaç adı, barkod veya parti numarası ile ara...',
      searchMedicinePlaceholder: 'İlaç adı, barkod veya etken madde ile arayın / okutun...',
      selectedMedicineDetails: 'Seçili İlaç Bilgileri (Salt Okunur)',
      changeMedicine: 'İlaç Değiştir',
      medicineNotFound: 'Aranan kriterle eşleşen kayıtlı ilaç bulunamadı.',
      addNewMedicineBtn: 'Yeni İlaç Ekle',
      barcodeScannerHint: 'Barkod okuyucu ile doğrudan tarama yapıp Enter tuşuna basabilirsiniz.',
      updateSalePrice: 'Satış fiyatını güncelle',
      newSalePrice: 'Yeni Satış Fiyatı',
      confirmSalePriceChange: 'Yeni satış fiyatının gelecek tüm satışlara uygulanmasını onaylıyorum',
      salePriceUpdatedNotice: 'Satış fiyatı güncellendi (geçmiş satışlar ve eski parti maliyetleri korunur).',
      salePriceConfirmedTag: 'Fiyat Değişikliği Onaylandı',
      validationSelectMedicine: 'Lütfen listeden bir ilaç seçin veya yeni ilaç ekleyin.',
      validationBatchRequired: 'Parti numarası boş bırakılamaz.',
      validationInvalidQty: 'Miktar en az 1 tam sayı olmalıdır.',
      validationInvalidRemainingQty: 'Kalan miktar 0 veya pozitif tam sayı olmalıdır.',
      validationNegativePrice: 'Alış fiyatı negatif olamaz.',
      validationInvalidSalePrice: 'Satış fiyatı sıfırdan büyük olmalıdır.',
      validationConfirmSalePrice: 'Lütfen yeni satış fiyatı değişikliğini onaylayın.',
      validationExpiredDate: 'Son kullanma tarihi bugünden ileri bir tarih olmalıdır.',
      batchSalePrice: 'Parti Satış Fiyatı',
      previousBatchSuggested: 'Önceki partinin alış ve satış fiyatları otomatik önerildi; bu parti için bağımsız düzenleyebilirsiniz.',
      olderBatchesUnchangedHint: 'Bu partiye özel fiyatlar önceki partilerin alış veya satış fiyatlarını değiştirmez.',
      batchPricingModeTitle: 'Parti Bazlı Satış Fiyatlandırması (Yapılandırılabilir Mod)',
      batchPricingModeDesc: 'Farklı ulusal ilaç fiyatlandırma mevzuatlarına göre açılıp kapatılabilir; aktifken her parti kendi bağımsız satış fiyatıyla satılır.',
      batchPricingModeOn: 'Parti Bazlı Fiyat Aktif',
      batchPricingModeOff: 'Sabit İlaç Fiyatı',
      lowBatchThresholdLabel: 'Düşük Parti Eşiği',
      editBatchTitle: 'Parti Bilgilerini Düzenle',
      editBatchHint: 'Bu düzenleme yalnızca seçili partiyi günceller; diğer partileri veya geçmiş satışları etkilemez.',
      batchUpdated: 'Parti bilgileri güncellendi.',
      legendTitle: 'Durum Göstergesi',
      legacyPriceNote: 'Eski kayıt — fiyatı doğrulamak için düzenleyin',
      latestBatchRef: 'Son Parti Fiyatı',
      historicalBatchLocked: 'Tükenen, satış görmüş veya miadı dolmuş parti kayıtları kalıcı olarak silinemez; arşivde korunur.',
      activeInventoryTab: 'Aktif Stok',
      archivedBatchesTab: 'Arşivlenen Partiler',
      archivedSubtitle: 'Stoku tükenen veya miadı kapatılan tüm partiler tarihsel kayıtları korunarak arşivlenir.',
      archiveFilterAll: 'Tüm Arşiv',
      archiveFilterSoldOut: 'Satışla Tükenenler',
      archiveFilterExpiredSettled: 'Miadı Kapatılanlar',
      archivedStatusDepleted: 'Tükendi — Arşivlendi',
      archivedStatusSettled: 'Miad Kapatıldı — Arşiv',
      soldQtyLabel: 'Satılan',
      returnedDisposedLabel: 'İade / İmha',
      archivedAtLabel: 'Arşiv Tarihi',
      outOfStockMedicinesTitle: 'Şu An Stokta Olmayan İlaçlar',
      medicineAvailability: 'İlaç Durumu',
      totalSellableShort: 'Satılabilir Toplam',
      batchArchivedToast: 'Parti stoğu tükendiği için otomatik olarak Arşivlenen Partiler sekmesine taşındı.',
      batchReactivatedToast: 'Müşteri iadesi ile parti stoğu geri yüklendi ve aktif stoğa alındı.',
      noArchivedBatches: 'Arşivlenmiş parti kaydı bulunmuyor.',
      viewMedicineHistory: 'İlaç ve Parti Geçmişi',
    },
    pos: {
      title: 'Satış Yap',
      subtitle: 'Hızlı barkod arama, sepet yönetimi ve FEFO otomatik stok düşümü',
      searchPlaceholder: 'Barkod okutun, ilaç adı veya etken madde yazın...',
      cartTitle: 'Satış Sepeti',
      emptyCart: 'Sepet henüz boş',
      emptyCartHint: 'Soldaki listeden ilaç seçerek satışa başlayabilirsiniz.',
      addToCart: 'Sepete Ekle',
      outOfStock: 'Stok Yok',
      viewAlternatives: 'Muadil Gör',
      inStock: 'Stokta',
      customerName: 'Hasta / Müşteri Adı',
      walkInCustomer: 'Perakende Müşteri',
      prescriptionNo: 'Reçete / Medula No (Opsiyonel)',
      discount: 'İndirim (%)',
      paymentMethod: 'Ödeme Yöntemi',
      subtotal: 'Ara Toplam',
      discountAmount: 'İndirim Tutarı',
      grandTotal: 'Genel Toplam',
      completeSale: 'Satışı Tamamla',
      clearCart: 'Sepeti Temizle',
      saleSuccessTitle: 'Satış Tamamlandı',
      saleSuccessDesc: 'Stoklar en yakın son kullanma tarihli partilerden otomatik olarak düşüldü.',
      receiptNumber: 'Fiş Numarası',
      fefoNotice: 'Stok düşümü FEFO (İlk Biten İlk Çıkar) kuralına göre otomatik yapılır.',
      insufficientStock: 'Yeterli geçerli stok bulunmuyor.',
      expiredOnlyWarning: 'Mevcut stokun SKT süresi dolduğu için satılamaz.',
      substitutedTag: 'Muadil Değişimi (Eczacı Onaylı)',
      barcodeNotFound: 'Okutulan barkoda ait ilaç bulunamadı.',
      multiBatchBreakdown: 'Çoklu Parti FEFO Fiyat Dağılımı',
      batchPriceRange: 'Parti aralığı',
      batchLabel: 'Parti',
    },
    suppliers: {
      title: 'Tedarikçiler',
      subtitle: 'Anlaşmalı ecza depoları, iletişim bilgileri ve sipariş geçmişi',
      addSupplier: 'Tedarikçi Ekle',
      editSupplier: 'Tedarikçi Düzenle',
      name: 'Firma / Depo Adı',
      contactPerson: 'Yetkili Kişi',
      phone: 'Telefon',
      email: 'E-posta',
      city: 'Şehir',
      taxId: 'Vergi No',
      categories: 'Tedarik Kategorileri',
      lastOrder: 'Son Sipariş',
      recordOrder: 'Sipariş Tarihi Güncelle',
      orderRecorded: 'Son sipariş tarihi bugün olarak güncellendi.',
      savedSuccess: 'Tedarikçi bilgileri kaydedildi.',
      deletedSuccess: 'Tedarikçi silindi.',
      deleteConfirm: 'Bu tedarikçi kaydını silmek istiyor musunuz?',
    },
    alerts: {
      title: 'Uyarılar',
      subtitle: 'Kritik stok seviyeleri ve yaklaşan son kullanma tarihleri',
      filterAll: 'Tüm Uyarılar',
      filterLowStock: 'Düşük Stok',
      filterExpiry: 'SKT Uyarıları',
      lowStockTitle: 'Düşük ve Kritik Stok Uyarıları',
      expiryTitle: 'Son Kullanma Tarihi (SKT) Uyarıları',
      criticalOutOfStock: 'Stok Tükendi',
      belowMinimum: 'Minimum Eşik Altında',
      alreadyExpired: 'SKT Süresi Dolmuş',
      expiringSoon: 'SKT Yaklaşıyor',
      currentStock: 'Geçerli Stok',
      minThreshold: 'Min. Eşik',
      restockAction: 'Stok Girişi Yap',
      checkAlternatives: 'Muadil İncele',
      allClearTitle: 'Kritik uyarı bulunmuyor',
      allClearDesc: 'Seçili filtre için riskli stok veya SKT uyarısı tespit edilmedi.',
      batchInfo: 'Parti',
    },
    alternatives: {
      title: 'Muadil İlaçlar',
      subtitle: 'Aynı etken madde ve dozaja sahip eşdeğer ilaç grupları',
      searchPlaceholder: 'İlaç adı veya etken madde (örn. Parasetamol, Amoksisilin)...',
      warningTitle: 'Eczacı Onayı Zorunludur',
      warningBody:
        'Muadil ilaç değişimi yapılmadan önce etken madde, dozaj, farmasötik form ve hasta alerji öyküsü sorumlu eczacı tarafından doğrulanmalıdır.',
      confirmCheckbox: 'Etken madde ve dozaj eşdeğerliğini kontrol ettim, eczacı olarak muadil değişimini onaylıyorum.',
      pharmacistConfirmedBadge: 'Eczacı Onayı Verildi',
      originalMedicine: 'Referans İlaç',
      equivalentGroup: 'Eşdeğer Etken Madde Grubu',
      availableAlternatives: 'Muadil Seçenekleri',
      priceDiff: 'Fiyat Farkı',
      addSubstituteToCart: 'Muadil Olarak Sepete Ekle',
      confirmationRequiredToast: 'Lütfen önce yukarıdaki Eczacı Onayı kutucuğunu işaretleyin.',
      addedToCartToast: 'Muadil ilaç eczacı onayı ile satış sepetine eklendi.',
      noEquivalents: 'Bu kriterle eşleşen muadil ilaç grubu bulunamadı.',
      sameActiveIngredient: 'Ortak Etken Madde',
    },
    reports: {
      title: 'Raporlar',
      subtitle: 'Günlük ve aylık satış hacmi, SKT kayıpları, net kâr analizi ve CSV dışa aktarım',
      dailyTab: 'Günlük Performans',
      monthlyTab: 'Aylık Performans',
      totalRevenue: 'Toplam Ciro',
      totalCost: 'Toplam Maliyet',
      netProfit: 'Net Kâr (SKT Düşülmüş)',
      grossSalesProfit: 'Brüt Satış Kârı',
      expiryLosses: 'Kesinleşen SKT Zararı',
      recoveredRefunds: 'Tedarikçi İade Telafisi',
      adjustedNetProfit: 'Net Kâr (SKT Zararı Sonrası)',
      potentialExpiryValue: 'Bekleyen Potansiyel SKT Riski',
      profitMargin: 'Kâr Marjı',
      totalTransactions: 'İşlem Sayısı',
      avgBasket: 'Ortalama Sepet',
      chartTitleDaily: 'Son 14 Günlük Ciro ve Net Kâr Grafiği',
      chartTitleMonthly: 'Son 6 Aylık Ciro ve Net Kâr Grafiği',
      topMedicinesTitle: 'En Çok Satılan İlaçlar',
      salesHistoryTitle: 'Detaylı Satış Geçmişi',
      expiryHistoryTitle: 'Dönem İçi SKT İade & İmha Kayıtları',
      qtySold: 'Satılan Adet',
      revenue: 'Ciro',
      profit: 'Kâr',
      csvExported: 'Finansal rapor CSV dosyası olarak indirildi.',
      periodNetProfitNote: 'Kesinleşen SKT zararları (alış maliyeti − tedarikçi iadesi) kâr hesabına yansıtılır; bekleyen potansiyel risk çift sayımı önlemek için ayrı gösterilir.',
      customTab: 'Özel Tarih Aralığı',
      allTimeTab: 'Tüm Zamanlar',
      startDate: 'Başlangıç',
      endDate: 'Bitiş',
      bestSellingTitle: 'En Çok Satan İlaçlar',
      mostProfitableTitle: 'En Kârlı İlaçlar',
      medicinePerformanceTitle: 'İlaç Bazlı Performans ve Parti Kırılımı',
      medicinePerformanceSubtitle: 'Tarihsel satış gelirleri ve brüt kâr, satılan her partinin kendi alış ve satış fiyatları üzerinden hesaplanır.',
      searchMedicinePlaceholder: 'İlaç adı veya barkod ara...',
      purchasedQty: 'Alınan',
      netSoldQty: 'Net Satış',
      sellableStock: 'Satılabilir Stok',
      cogs: 'Satış Maliyeti',
      grossProfit: 'Brüt Kâr',
      expiredLoss: 'SKT Zararı',
      supplierRefunds: 'Tedarikçi İadesi',
      batchBreakdownTitle: 'Parti Bazlı Satış ve Kâr Kırılımı',
      customerReturned: 'Müşteri İadesi',
      supplierReturned: 'Depo İadesi',
      disposed: 'İmha',
      currentQty: 'Kalan',
      customerReturnAction: 'Müşteri İadesi',
      customerReturnsTitle: 'Dönem İçi Müşteri İadeleri',
      openFullHistory: 'Tam Geçmiş',
      legacyUnlinkedBatch: 'Eski Fatura Kaydı',
    },
    history: {
      title: 'İlaç Yaşam Döngüsü ve Parti Geçmişi',
      subtitle: 'Aktif, tükenen ve miadı dolmuş partiler ile satış, müşteri iadesi ve stok hareket kayıtları',
      tabActiveBatches: 'Aktif Partiler',
      tabArchivedBatches: 'Tükenen (Arşiv)',
      tabExpiredBatches: 'Miadı Dolanlar',
      tabSalesHistory: 'Satış Geçmişi',
      tabMovements: 'Stok Hareketleri',
      noActiveBatches: 'Bu ilaç için aktif geçerli parti bulunmuyor.',
      noArchivedBatches: 'Bu ilaç için tükenmiş arşiv partisi bulunmuyor.',
      noExpiredBatches: 'Bu ilaç için miadı dolmuş parti kaydı bulunmuyor.',
      noSalesHistory: 'Bu ilaca ait kaydedilmiş satış işlemi bulunmuyor.',
      noMovements: 'Bu ilaca ait stok hareket kaydı bulunmuyor.',
      movementIntake: 'Stok Girişi',
      movementSale: 'Satış Çıkışı',
      movementCustomerReturn: 'Müşteri İadesi',
      movementSupplierReturn: 'Tedarikçiye İade',
      movementDisposal: 'Yetkili İmha',
      movementAdjustment: 'Stok Düzeltme',
      movementType: 'Hareket Türü',
      qtyDelta: 'Miktar Değişimi',
      referenceNo: 'Referans',
      actor: 'İşlemi Yapan',
      reason: 'Açıklama / Neden',
      customerReturnTitle: 'Müşteri İadesi Kaydet',
      customerReturnSubtitle: 'Geçerli son kullanma tarihli parti için müşteri iadesi işlendiğinde tükenmiş partiler otomatik olarak yeniden aktifleştirilir.',
      selectBatch: 'İade Edilecek Parti',
      returnQty: 'İade Adedi',
      maxReturnableHint: 'İade edilebilir azami adet',
      refundToCustomer: 'Müşteriye İade Tutarı',
      returnReason: 'İade Nedeni',
      returnDate: 'İade Tarihi',
      confirmReturnBtn: 'Müşteri İadesini Onayla',
      returnSuccess: 'Müşteri iadesi kaydedildi ve stok güncellendi.',
      returnReactivatedSuccess: 'Müşteri iadesi kaydedildi ve tükenen parti otomatik olarak yeniden aktifleştirildi.',
      validationBatchExpired: 'Miadı dolmuş bir parti müşteri iadesiyle satılabilir stoğa geri alınamaz.',
      validationExceedsReturnable: 'İade adedi bu fişten iade edilebilir kalan miktarı aşamaz.',
      validationInvalidQty: 'İade adedi en az 1 tam sayı olmalıdır.',
      validationReasonRequired: 'Lütfen iade nedenini yazın.',
      validationDateRequired: 'Lütfen geçerli bir iade tarihi seçin.',
      validationDuplicate: 'Bu iade işlemi zaten gönderildi.',
      customerReturnReasons: [
        'Hekim Reçete Değişikliği',
        'Yanlış Kutu / Dozaj İadesi',
        'Açılmamış Ambalaj Müşteri İadesi',
      ],
    },
    expired: {
      title: 'Miadı Dolan İlaçlar Yönetimi',
      subtitle: 'SKT süresi dolmuş partilerin tespiti, tedarikçi iadesi, yetkili imha kaydı ve kesinleşen maliyet zararı takibi',
      prototypeDisclaimer: 'Bu modül eczane içi stok ve maliyet muhasebesi prototipidir; resmi mevzuat veya İTS uyumluluk beyanı yerine geçmez.',
      pharmacistOnlyBanner: 'Tedarikçiye iade ve imha kaydı işlemleri yalnızca Sorumlu Eczacı rolü tarafından onaylanabilir. Mevcut hesabınızla kayıtları yalnızca salt okunur inceleyebilirsiniz.',
      potentialLossCard: 'Potansiyel Maliyet Zararı',
      potentialLossHint: 'henüz iade/imha edilmemiş miatlı stok',
      recoveredRefundsCard: 'Geri Kazanılan İadeler',
      recoveredRefundsHint: 'tedarikçilerden tahsil edilen tutar',
      finalizedLossCard: 'Kesinleşen SKT Zararı',
      finalizedLossHint: 'alış maliyeti − tedarikçi telafisi',
      activeExpiredCard: 'Aktif Miadı Dolmuş Parti',
      activeExpiredHint: 'satıştan otomatik engellenmiş',
      searchPlaceholder: 'İlaç adı, barkod, parti no veya tedarikçi ara...',
      filterActive: 'Aktif Miadlılar',
      filterAll: 'Tüm Miadlı Partiler',
      filterSettled: 'İşlemi Tamamlananlar',
      medicine: 'İlaç',
      barcode: 'Barkod',
      batchNumber: 'Parti No',
      supplier: 'Tedarikçi',
      expiryDate: 'SKT',
      remainingExpiredQty: 'Kalan Miadlı Adet',
      purchasePrice: 'Birim Alış',
      potentialLoss: 'Potansiyel Zarar',
      processedSummary: 'İşlenen',
      returnedQtyTag: 'İade',
      disposedQtyTag: 'İmha',
      statusActiveExpired: 'Miadı Dolmuş — Satış Engelli',
      statusPartiallyProcessed: 'Kısmi İşlem Gördü',
      statusSettled: 'Tamamı İade / İmha Edildi',
      returnToSupplier: 'Tedarikçiye İade',
      recordDisposal: 'İmha Kaydı Gir',
      settledLabel: 'Kapatıldı',
      pharmacistOnlyShort: 'Eczacı Yetkisi Gerekir',
      returnModalTitle: 'Tedarikçiye İade Kaydı',
      returnModalSubtitle: 'Seçili miatlı partiden tedarikçiye iade edilen miktarı ve gerçekleşen iade telafisini kaydedin.',
      disposalModalTitle: 'Yetkili İmha İşlemi Kaydet',
      disposalModalSubtitle: 'Bu işlem yalnızca yetkili imha kaydını stok ve finansal deftere işler; imha prosedürü talimatı sunmaz.',
      disposalConfirmTitle: 'İmha Kaydını Onayla',
      disposalConfirmDesc: 'Aşağıdaki yetkili imha kaydı kalıcı olarak stoktan düşülecek ve kesinleşen finansal zarar olarak raporlara işlenecektir.',
      disposalConfirmCheckbox: 'Sorumlu eczacı olarak bu yetkili imha kaydının doğruluğunu onaylıyorum.',
      operationQty: 'İşlem Adedi',
      maxQtyHint: 'Maksimum işlenebilir adet',
      reasonLabel: 'İşlem Nedeni',
      reasonPlaceholder: 'Nedeni seçin veya yazın...',
      notesLabel: 'Açıklama / Belge Notu (Opsiyonel)',
      notesPlaceholder: 'İrsaliye no, mutabakat veya tutanak notu...',
      returnDate: 'İade Tarihi',
      disposalDate: 'İmha Tarihi',
      actualRefundAmount: 'Gerçekleşen İade Tutarı',
      maxRefundHint: 'Parti alış maliyeti sınırı',
      originalPurchaseCost: 'Orijinal Alış Maliyeti',
      supplierCompensation: 'Tedarikçi İade Telafisi',
      finalizedLossPreview: 'Kesinleşecek Net Zarar',
      proceedToConfirm: 'Onay Adımına Geç',
      confirmDisposalAction: 'İmha Kaydını Onayla ve Kaydet',
      confirmReturnAction: 'İade İşlemini Kaydet',
      backToEdit: 'Bilgilere Dön',
      returnReasons: [
        'Miad İadesi — Depo Mutabakatı',
        'Sözleşmeli Dönem İadesi',
        'Kısa Miadlı Teslimat İadesi',
        'Üretici Geri Çağırma İadesi',
      ],
      disposalReasons: [
        'İade Dışı / Miad Dolumu İmha Kaydı',
        'Ambalaj Hasarı ve Miad Dolumu',
        'Soğuk Zincir / Saklama Bozulması',
        'Tedarikçi İade Kapsamı Dışı İmha',
      ],
      validationInvalidQty: 'İşlem miktarı en az 1 tam sayı olmalıdır.',
      validationExceedsRemaining: 'Girilen miktar kalan miadlı parti adedini aşamaz.',
      validationNegativeRefund: 'İade tutarı negatif olamaz.',
      validationRefundExceedsCost: 'İade tutarı seçilen adedin orijinal alış maliyetini aşamaz.',
      validationReasonRequired: 'Lütfen bir işlem nedeni seçin veya yazın.',
      validationDateRequired: 'Lütfen geçerli bir tarih seçin.',
      validationConfirmRequired: 'Lütfen imha kaydı onay kutucuğunu işaretleyin.',
      validationDuplicateOp: 'Bu parti için aynı işlem zaten kaydedildi veya gönderim devam ediyor.',
      validationPharmacistOnly: 'Bu işlem yalnızca Sorumlu Eczacı yetkisiyle yapılabilir.',
      validationAlreadySettled: 'Bu partide işlenecek miatlı stok kalmamıştır.',
      returnSuccess: 'Tedarikçi iade işlemi ve telafi tutarı kalıcı geçmişe kaydedildi.',
      disposalSuccess: 'Yetkili imha kaydı ve kesinleşen zarar kalıcı geçmişe işlendi.',
      noExpiredBatches: 'Bu filtrede miadı dolmuş parti bulunmuyor',
      noExpiredBatchesHint: 'Aktif stoktaki tüm partiler son kullanma tarihi açısından geçerlidir.',
      historyTitle: 'Kalıcı İade ve İmha İşlem Geçmişi',
      historySubtitle: 'Tüm kısmi ve tam iadeler ile yetkili imha kayıtları denetim amacıyla kalıcı olarak saklanır.',
      filterAllOps: 'Tüm İşlemler',
      filterReturns: 'Tedarikçi İadeleri',
      filterDisposals: 'İmha Kayıtları',
      referenceNo: 'Kayıt No',
      operationType: 'İşlem Türü',
      typeReturn: 'Tedarikçi İadesi',
      typeDisposal: 'Yetkili İmha',
      qty: 'Adet',
      originalCost: 'Alış Maliyeti',
      refundAmount: 'İade Telafisi',
      actualLoss: 'Kesinleşen Zarar',
      performedBy: 'Onaylayan Eczacı',
      operationDate: 'İşlem Tarihi',
      noOperations: 'Henüz kaydedilmiş iade veya imha işlemi bulunmuyor.',
      manageExpiredAction: 'Miad İşlemi Yap',
    },
    users: {
      title: 'Kullanıcılar',
      subtitle: 'Eczacı ve eczane personeli rol yetkilendirme yönetimi',
      addUser: 'Yeni Kullanıcı Ekle',
      editUser: 'Kullanıcıyı Düzenle',
      fullName: 'Ad Soyad',
      username: 'Kullanıcı Adı',
      password: 'Şifre',
      role: 'Görev / Rol',
      licenseNo: 'Diploma / Sicil No',
      email: 'E-posta',
      phone: 'Telefon',
      shift: 'Vardiya',
      lastLogin: 'Son Giriş',
      pharmacistPerms: 'Tam yetki: Stok, satış, muadil onayı, raporlar ve kullanıcı yönetimi',
      staffPerms: 'Satış ve stok görüntüleme, stok girişi (muadil değişimi eczacı onayı gerektirir)',
      savedSuccess: 'Kullanıcı kaydı güncellendi.',
      deletedSuccess: 'Kullanıcı silindi.',
      cannotDeleteSelf: 'Aktif oturum açmış kendi hesabınızı silemezsiniz.',
      usernameExists: 'Bu kullanıcı adı zaten kullanılıyor.',
      currentUserLabel: 'Aktif Hesap',
    },
  },
  ar: {
    appName: 'الصيدلية الذكية',
    appTagline: 'نظام إدارة المخزون والمبيعات الصيدلانية',
    nav: {
      dashboard: 'نظرة عامة',
      medicines: 'الأدوية',
      stock: 'إدارة المخزون',
      expired: 'منتهية الصلاحية',
      pos: 'نقطة البيع',
      suppliers: 'الموردون',
      alerts: 'التنبيهات',
      alternatives: 'الأدوية البديلة',
      reports: 'التقارير',
      users: 'المستخدمون',
    },
    common: {
      search: 'بحث',
      add: 'إضافة',
      edit: 'تعديل',
      delete: 'حذف',
      save: 'حفظ',
      cancel: 'إلغاء',
      confirm: 'تأكيد',
      close: 'إغلاق',
      actions: 'إجراءات',
      status: 'الحالة',
      active: 'نشط',
      inactive: 'غير نشط',
      all: 'الكل',
      yes: 'نعم',
      no: 'لا',
      loading: 'جاري التحميل...',
      noResults: 'لم يتم العثور على سجلات مطابقة لمعايير البحث.',
      resetFilters: 'مسح الفلاتر',
      total: 'الإجمالي',
      date: 'التاريخ',
      notes: 'ملاحظات',
      logout: 'تسجيل الخروج',
      resetDemoData: 'إعادة تعيين البيانات التجريبية',
      resetDemoConfirm: 'هل تريد إعادة جميع البيانات إلى الحالة التجريبية الافتراضية؟',
      currencySymbol: '₺',
      units: 'علبة',
      daysLeft: 'يوم متبقي',
      expiredDaysAgo: 'انتهى منذ يوم',
      today: 'اليوم',
      exportCsv: 'تصدير CSV',
      printReceipt: 'طباعة الإيصال',
      requiredField: 'هذا الحقل مطلوب',
    },
    categories: {
      analgesic: 'مسكنات وخافضات حرارة',
      antibiotic: 'مضادات حيوية',
      cardiovascular: 'أمراض القلب والأوعية',
      gastrointestinal: 'المعدة والجهاز الهضمي',
      respiratory: 'الجهاز التنفسي',
      vitamin: 'فيتامينات ومكملات',
    },
    roles: {
      pharmacist: 'صيدلي مسؤول',
      staff: 'مساعد صيدلي / فني',
    },
    paymentMethods: {
      cash: 'نقداً',
      card: 'بطاقة ائتمان',
      sgk: 'تأمين صحي (SGK)',
    },
    login: {
      title: 'تسجيل الدخول',
      subtitle: 'سجّل الدخول للوصول إلى لوحة إدارة المخزون والتشغيلات ونقطة البيع.',
      username: 'اسم المستخدم',
      password: 'كلمة المرور',
      signIn: 'دخول إلى النظام',
      demoCredentials: 'بيانات الدخول التجريبية',
      fillDemo: 'تعبئة البيانات التجريبية',
      invalidCredentials: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
      inactiveAccount: 'هذا الحساب غير نشط حالياً.',
      welcomeBack: 'مرحباً بعودتك',
      feature1: 'تتبع تلقائي للتشغيلات وتواريخ الانتهاء وفق قاعدة FEFO',
      feature2: 'مطابقة البدائل الدوائية حسب المادة الفعالة مع تأكيد الصيدلي',
      feature3: 'خصم فوري للمخزون وتحليل الأرباح اليومية والشهرية وتصدير CSV',
    },
    dashboard: {
      title: 'نظرة عامة',
      subtitle: 'ملخص المبيعات اليومية ومستويات المخزون والتنبيهات الحرجة',
      todaySales: 'مبيعات اليوم',
      totalStock: 'إجمالي المخزون الصالح',
      activeAlerts: 'التنبيهات النشطة',
      monthlyProfit: 'صافي الربح الشهري',
      salesCountLabel: 'عملية بيع',
      skuCountLabel: 'صنف دوائي',
      criticalLabel: 'مخزون منخفض وانتهاء صلاحية',
      marginLabel: 'متوسط الهامش',
      revenueChartTitle: 'تحليل الإيرادات وصافي الربح',
      revenueChartSubtitle: 'الأداء المالي الفوري المحسوب من عمليات البيع المكتملة',
      dailyView: 'آخر 7 أيام',
      monthlyView: 'آخر 6 أشهر',
      revenueLegend: 'إجمالي الإيرادات',
      profitLegend: 'صافي الربح',
      recentAlertsTitle: 'التنبيهات ذات الأولوية',
      viewAllAlerts: 'عرض كل التنبيهات',
      recentSalesTitle: 'أحدث عمليات البيع',
      goToPos: 'عملية بيع جديدة',
      noAlerts: 'جميع مستويات المخزون وتواريخ الصلاحية ضمن النطاق الآمن.',
      receipt: 'رقم الإيصال',
      cashier: 'الموظف',
      amount: 'المبلغ',
      payment: 'الدفع',
      expiredStockValue: 'قيمة المخزون المنتهي',
      recoveredRefunds: 'تعويضات الموردين المستردة',
      finalizedExpiryLosses: 'خسائر الانتهاء المحققة',
      potentialLossNote: 'خسارة محتملة غير معالجة بعد',
      refundOpsCount: 'عملية إرجاع مستردة',
      netAfterCompensation: 'صافي الخسارة بعد التعويض',
      manageExpired: 'إدارة منتهية الصلاحية',
    },
    medicines: {
      title: 'الأدوية',
      subtitle: 'إدارة الباركود والمادة الفعالة والأسعار والحد الأدنى للمخزون',
      addMedicine: 'إضافة دواء جديد',
      editMedicine: 'تعديل بيانات الدواء',
      searchPlaceholder: 'ابحث باسم الدواء أو الباركود أو المادة الفعالة...',
      barcode: 'الباركود',
      name: 'اسم الدواء',
      activeIngredient: 'المادة الفعالة',
      dosageForm: 'التركيز / الشكل',
      manufacturer: 'الشركة المصنعة',
      category: 'الفئة',
      purchasePrice: 'سعر الشراء',
      salePrice: 'سعر البيع',
      stock: 'المخزون المتاح',
      minStock: 'الحد الأدنى',
      prescription: 'حالة الوصفة',
      rxRequired: 'بوصفة طبية',
      otc: 'بدون وصفة',
      shelf: 'موقع الرف',
      initialBatchQty: 'الكمية الابتدائية',
      initialBatchNo: 'رقم التشغيلة الأولى',
      initialExpiry: 'تاريخ انتهاء التشغيلة',
      deleteConfirmTitle: 'حذف الدواء',
      deleteConfirmDesc: 'هل أنت متأكد من حذف هذا الدواء وجميع تشغيلاته المرتبطة؟',
      savedSuccess: 'تم حفظ بيانات الدواء بنجاح.',
      deletedSuccess: 'تم حذف سجل الدواء.',
      dosage: 'التركيز',
      form: 'الشكل الصيدلاني',
      duplicateBarcode: 'يوجد دواء مسجل مسبقاً بنفس رقم الباركود.',
      duplicateNameDosage: 'يوجد دواء مسجل مسبقاً بنفس الاسم والتركيز.',
      invalidPrice: 'لا يمكن أن تكون قيم الأسعار سالبة.',
      availabilityStatus: 'حالة التوفر',
      statusInStock: 'متوفر',
      statusLowStock: 'مخزون منخفض',
      statusOutOfStock: 'نفد المخزون',
      viewHistory: 'السجل',
      expiredUnitsNote: 'منتهي',
    },
    stock: {
      title: 'إدارة المخزون',
      subtitle: 'تتبع أرقام التشغيلات وتواريخ انتهاء الصلاحية وإدخال المخزون',
      addEntry: 'إدخال مخزون جديد',
      batchNumber: 'رقم التشغيلة',
      medicine: 'الدواء',
      expiryDate: 'تاريخ الانتهاء',
      quantity: 'الكمية المدخلة',
      remaining: 'المتبقي',
      remainingLabel: 'المتبقي',
      originalLabel: 'الأصلي',
      supplier: 'المورد / المستودع',
      entryDate: 'تاريخ الإدخال',
      unitCost: 'تكلفة الوحدة',
      filterAll: 'كل التشغيلات',
      filterHealthy: 'سليمة',
      filterExpiring: 'تنتهي قريباً (≤90 يوم)',
      filterLowStock: 'مخزون منخفض',
      filterOutOfStock: 'نفد المخزون',
      filterExpired: 'منتهية الصلاحية',
      statusValid: 'صالح',
      statusHealthy: 'مخزون سليم',
      statusExpiring: 'ينتهي قريباً',
      statusLowStock: 'مخزون منخفض',
      statusExpired: 'منتهي الصلاحية',
      statusExpiredBlocked: 'منتهي الصلاحية — البيع محظور',
      statusDepleted: 'نفد',
      statusOutOfStock: 'نفد المخزون',
      entrySuccess: 'تم تسجيل إدخال المخزون بنجاح.',
      removeBatchConfirm: 'هل تريد إزالة هذه التشغيلة من المخزون؟',
      batchRemoved: 'تمت إزالة سجل التشغيلة.',
      selectMedicine: 'اختر الدواء',
      selectSupplier: 'اختر المورد',
      searchPlaceholder: 'ابحث باسم الدواء أو الباركود أو رقم التشغيلة...',
      searchMedicinePlaceholder: 'ابحث أو امسح بالباركود أو الاسم أو المادة الفعالة...',
      selectedMedicineDetails: 'بيانات الدواء المحدد (للقراءة فقط)',
      changeMedicine: 'تغيير الدواء',
      medicineNotFound: 'لم يتم العثور على دواء مسجل مطابق لهذا البحث.',
      addNewMedicineBtn: 'إضافة دواء جديد',
      barcodeScannerHint: 'يمكنك المسح مباشرة بجهاز قارئ الباركود والضغط على Enter.',
      updateSalePrice: 'تحديث سعر البيع',
      newSalePrice: 'سعر البيع الجديد',
      confirmSalePriceChange: 'أؤكد تطبيق سعر البيع الجديد على المبيعات القادمة',
      salePriceUpdatedNotice: 'تم تحديث سعر البيع للمبيعات القادمة دون تعديل الفواتير أو التشغيلات السابقة.',
      salePriceConfirmedTag: 'تم تأكيد تغيير السعر',
      validationSelectMedicine: 'يرجى اختيار دواء من القائمة أو إضافة دواء جديد.',
      validationBatchRequired: 'رقم التشغيلة مطلوب ولا يمكن تركه فارغاً.',
      validationInvalidQty: 'يجب أن تكون الكمية عدداً صحيحاً موجباً (1 على الأقل).',
      validationInvalidRemainingQty: 'يجب أن تكون الكمية المتبقية عدداً صحيحاً (0 أو أكثر).',
      validationNegativePrice: 'سعر الشراء للوحدة لا يمكن أن يكون سالباً.',
      validationInvalidSalePrice: 'يجب أن يكون سعر البيع أكبر من صفر.',
      validationConfirmSalePrice: 'يرجى تأكيد تغيير سعر البيع الجديد.',
      validationExpiredDate: 'يجب أن يكون تاريخ انتهاء الصلاحية أحدث من تاريخ اليوم.',
      batchSalePrice: 'سعر بيع التشغيلة',
      previousBatchSuggested: 'تم اقتراح أسعار التشغيلة السابقة تلقائياً؛ يمكنك تعديلها بشكل مستقل لهذه التشغيلة.',
      olderBatchesUnchangedHint: 'تعديل أسعار هذه التشغيلة لا يغيّر أسعار الشراء أو البيع للتشغيلات الأقدم.',
      batchPricingModeTitle: 'تسعير البيع حسب التشغيلة (وضع قابل للتخصيص)',
      batchPricingModeDesc: 'قابل للتفعيل أو التعطيل وفق لوائح تسعير الدواء الوطنية المختلفة؛ عند التفعيل تُباع كل تشغيلة بسعرها المستقل.',
      batchPricingModeOn: 'تسعير التشغيلة مفعّل',
      batchPricingModeOff: 'سعر الدواء الموحد',
      lowBatchThresholdLabel: 'حد انخفاض التشغيلة',
      editBatchTitle: 'تعديل بيانات التشغيلة',
      editBatchHint: 'التعديلات هنا تخص هذه التشغيلة فقط ولا تؤثر على التشغيلات الأخرى أو المبيعات السابقة.',
      batchUpdated: 'تم تحديث بيانات التشغيلة بنجاح.',
      legendTitle: 'دليل الحالات',
      legacyPriceNote: 'سجل قديم — عدّل للتحقق من السعر',
      latestBatchRef: 'سعر آخر تشغيلة',
      historicalBatchLocked: 'لا يمكن حذف التشغيلات المؤرشفة أو التي عليها مبيعات أو منتهية الصلاحية؛ تُحفظ في الأرشيف.',
      activeInventoryTab: 'المخزون النشط',
      archivedBatchesTab: 'التشغيلات المؤرشفة',
      archivedSubtitle: 'تُؤرشف التشغيلات التي نفدت كميتها أو تمت تسويتها تلقائياً مع حفظ كامل السجل التاريخي.',
      archiveFilterAll: 'كل الأرشيف',
      archiveFilterSoldOut: 'نفدت بالبيع',
      archiveFilterExpiredSettled: 'منتهية ومسواة',
      archivedStatusDepleted: 'نفدت — مؤرشفة',
      archivedStatusSettled: 'منتهية ومغلقة — أرشيف',
      soldQtyLabel: 'المباع',
      returnedDisposedLabel: 'إرجاع / إتلاف',
      archivedAtLabel: 'تاريخ الأرشفة',
      outOfStockMedicinesTitle: 'الأدوية غير المتوفرة حالياً',
      medicineAvailability: 'توفر الدواء',
      totalSellableShort: 'المتاح للبيع',
      batchArchivedToast: 'تمت أرشفة التشغيلة تلقائياً بعد نفاد الكمية المتبقية.',
      batchReactivatedToast: 'تمت إعادة تنشيط التشغيلة المؤرشفة وتحديث المخزون المتاح.',
      noArchivedBatches: 'لا توجد تشغيلات مؤرشفة مطابقة.',
      viewMedicineHistory: 'سجل الدواء والتشغيلات',
    },
    pos: {
      title: 'نقطة البيع',
      subtitle: 'بحث سريع بالباركود وإدارة السلة والخصم التلقائي حسب الأقرب انتهاءً',
      searchPlaceholder: 'امسح الباركود أو اكتب اسم الدواء أو المادة الفعالة...',
      cartTitle: 'سلة المبيعات',
      emptyCart: 'السلة فارغة حالياً',
      emptyCartHint: 'اختر الأدوية من القائمة لإضافتها إلى الفاتورة.',
      addToCart: 'إضافة للسلة',
      outOfStock: 'غير متوفر',
      viewAlternatives: 'عرض البدائل',
      inStock: 'متوفر',
      customerName: 'اسم المريض / العميل',
      walkInCustomer: 'عميل نقدي',
      prescriptionNo: 'رقم الوصفة الطبية (اختياري)',
      discount: 'الخصم (%)',
      paymentMethod: 'طريقة الدفع',
      subtotal: 'المجموع الفرعي',
      discountAmount: 'قيمة الخصم',
      grandTotal: 'الإجمالي النهائي',
      completeSale: 'إتمام البيع',
      clearCart: 'إفراغ السلة',
      saleSuccessTitle: 'تمت عملية البيع بنجاح',
      saleSuccessDesc: 'تم خصم الكميات تلقائياً من التشغيلات الأقرب لتاريخ الانتهاء (FEFO).',
      receiptNumber: 'رقم الإيصال',
      fefoNotice: 'يتم خصم المخزون تلقائياً وفق مبدأ الأقرب انتهاءً يخرج أولاً.',
      insufficientStock: 'الكمية المتاحة الصالحة غير كافية.',
      expiredOnlyWarning: 'المخزون المتاح منتهي الصلاحية ولا يمكن بيعه.',
      substitutedTag: 'بديل دوائي (مؤكد من الصيدلي)',
      barcodeNotFound: 'لم يتم العثور على دواء مطابق للباركود الممسوح.',
      multiBatchBreakdown: 'تفصيل أسعار التشغيلات (FEFO)',
      batchPriceRange: 'نطاق التشغيلات',
      batchLabel: 'تشغيلة',
    },
    suppliers: {
      title: 'الموردون',
      subtitle: 'مستودعات الأدوية المعتمدة وبيانات التواصل وسجل الطلبات',
      addSupplier: 'إضافة مورد',
      editSupplier: 'تعديل بيانات المورد',
      name: 'اسم الشركة / المستودع',
      contactPerson: 'الشخص المسؤول',
      phone: 'رقم الهاتف',
      email: 'البريد الإلكتروني',
      city: 'المدينة',
      taxId: 'الرقم الضريبي',
      categories: 'فئات التوريد',
      lastOrder: 'آخر طلب',
      recordOrder: 'تحديث تاريخ الطلب',
      orderRecorded: 'تم تحديث تاريخ آخر طلب إلى اليوم.',
      savedSuccess: 'تم حفظ بيانات المورد.',
      deletedSuccess: 'تم حذف المورد.',
      deleteConfirm: 'هل تريد حذف سجل هذا المورد؟',
    },
    alerts: {
      title: 'التنبيهات',
      subtitle: 'تنبيهات انخفاض المخزون وتواريخ الصلاحية القريبة',
      filterAll: 'كل التنبيهات',
      filterLowStock: 'نقص المخزون',
      filterExpiry: 'انتهاء الصلاحية',
      lowStockTitle: 'تنبيهات المخزون المنخفض والحرج',
      expiryTitle: 'تنبيهات تاريخ انتهاء الصلاحية',
      criticalOutOfStock: 'نفد المخزون',
      belowMinimum: 'أقل من الحد الأدنى',
      alreadyExpired: 'منتهي الصلاحية',
      expiringSoon: 'يقترب من الانتهاء',
      currentStock: 'المخزون الصالح',
      minThreshold: 'الحد الأدنى',
      restockAction: 'إدخال مخزون',
      checkAlternatives: 'مراجعة البدائل',
      allClearTitle: 'لا توجد تنبيهات حرجة',
      allClearDesc: 'لم يتم رصد مخاطر مخزون أو صلاحية ضمن الفلتر المحدد.',
      batchInfo: 'التشغيلة',
    },
    alternatives: {
      title: 'الأدوية البديلة',
      subtitle: 'مجموعات البدائل المتطابقة في المادة الفعالة والتركيز',
      searchPlaceholder: 'ابحث باسم الدواء أو المادة الفعالة...',
      warningTitle: 'تأكيد الصيدلي إلزامي',
      warningBody:
        'قبل استبدال أي دواء ببديله، يجب على الصيدلي المسؤول التحقق من تطابق المادة الفعالة والتركيز والشكل الصيدلاني والتاريخ المرضي للمريض.',
      confirmCheckbox: 'لقد تحققت من تطابق المادة الفعالة والتركيز، وأوافق بصفتي صيدلياً على صرف البديل.',
      pharmacistConfirmedBadge: 'تم تأكيد الصيدلي',
      originalMedicine: 'الدواء المرجعي',
      equivalentGroup: 'مجموعة المادة الفعالة المتكافئة',
      availableAlternatives: 'الخيارات البديلة المتاحة',
      priceDiff: 'فرق السعر',
      addSubstituteToCart: 'إضافة كبديل للسلة',
      confirmationRequiredToast: 'يرجى تحديد مربع تأكيد الصيدلي أعلاه أولاً.',
      addedToCartToast: 'تمت إضافة البديل إلى سلة المبيعات بتأكيد الصيدلي.',
      noEquivalents: 'لم يتم العثور على مجموعة بدائل مطابقة لهذا البحث.',
      sameActiveIngredient: 'المادة الفعالة المشتركة',
    },
    reports: {
      title: 'التقارير',
      subtitle: 'إحصائيات المبيعات اليومية والشهرية وخسائر الصلاحية وتصدير CSV',
      dailyTab: 'الأداء اليومي',
      monthlyTab: 'الأداء الشهري',
      totalRevenue: 'إجمالي المبيعات',
      totalCost: 'إجمالي التكلفة',
      netProfit: 'صافي الربح (بعد خسائر الانتهاء)',
      grossSalesProfit: 'إجمالي ربح المبيعات',
      expiryLosses: 'خسائر الانتهاء المحققة',
      recoveredRefunds: 'تعويضات إرجاع الموردين',
      adjustedNetProfit: 'صافي الربح بعد خسائر الصلاحية',
      potentialExpiryValue: 'مخاطر الصلاحية المحتملة (غير محققة)',
      profitMargin: 'هامش الربح',
      totalTransactions: 'عدد المعاملات',
      avgBasket: 'متوسط الفاتورة',
      chartTitleDaily: 'المبيعات وصافي الربح لآخر 14 يوماً',
      chartTitleMonthly: 'المبيعات وصافي الربح لآخر 6 أشهر',
      topMedicinesTitle: 'الأدوية الأكثر مبيعاً',
      salesHistoryTitle: 'سجل المبيعات التفصيلي',
      expiryHistoryTitle: 'عمليات الإرجاع والإتلاف خلال الفترة',
      qtySold: 'الكمية المباعة',
      revenue: 'الإيراد',
      profit: 'الربح',
      csvExported: 'تم تنزيل التقرير المالي بصيغة CSV.',
      periodNetProfitNote: 'تُخصم الخسائر المحققة لانتهاء الصلاحية (تكلفة الشراء − تعويض المورد) من صافي الربح؛ وتُعرض القيمة المحتملة بشكل منفصل لمنع الازدواجية.',
      customTab: 'نطاق تاريخ مخصص',
      allTimeTab: 'كل الفترات',
      startDate: 'من تاريخ',
      endDate: 'إلى تاريخ',
      bestSellingTitle: 'الأدوية الأكثر مبيعاً',
      mostProfitableTitle: 'الأدوية الأكثر ربحية',
      medicinePerformanceTitle: 'تقرير أداء الأدوية وتفصيل التشغيلات',
      medicinePerformanceSubtitle: 'تُحسب الإيرادات والأرباح التاريخية باستخدام أسعار الشراء والبيع الفعلية المسجلة لكل تشغيلة مباعة.',
      searchMedicinePlaceholder: 'ابحث باسم الدواء أو الباركود...',
      purchasedQty: 'المشترى',
      netSoldQty: 'صافي المباع',
      sellableStock: 'المتاح للبيع',
      cogs: 'تكلفة المبيعات',
      grossProfit: 'إجمالي الربح',
      expiredLoss: 'خسائر الانتهاء',
      supplierRefunds: 'استرداد المورد',
      batchBreakdownTitle: 'تفصيل المبيعات والأرباح حسب التشغيلة',
      customerReturned: 'مرتجع عميل',
      supplierReturned: 'مرتجع مورد',
      disposed: 'إتلاف',
      currentQty: 'المتبقي',
      customerReturnAction: 'إرجاع عميل',
      customerReturnsTitle: 'مرتجعات العملاء خلال الفترة',
      openFullHistory: 'السجل الكامل',
      legacyUnlinkedBatch: 'سجل مبيعات سابق',
    },
    history: {
      title: 'سجل دورة حياة الدواء والتشغيلات',
      subtitle: 'التشغيلات النشطة والمؤرشفة والمنتهية وسجل المبيعات ومرتجعات العملاء وحركة المخزون',
      tabActiveBatches: 'التشغيلات النشطة',
      tabArchivedBatches: 'المؤرشفة (النافدة)',
      tabExpiredBatches: 'منتهية الصلاحية',
      tabSalesHistory: 'سجل المبيعات',
      tabMovements: 'حركة المخزون',
      noActiveBatches: 'لا توجد تشغيلات نشطة صالحة لهذا الدواء.',
      noArchivedBatches: 'لا توجد تشغيلات مؤرشفة لهذا الدواء.',
      noExpiredBatches: 'لا توجد تشغيلات منتهية الصلاحية لهذا الدواء.',
      noSalesHistory: 'لا توجد مبيعات مسجلة لهذا الدواء.',
      noMovements: 'لا توجد حركات مخزون مسجلة لهذا الدواء.',
      movementIntake: 'إدخال مخزون',
      movementSale: 'خصم بيع',
      movementCustomerReturn: 'مرتجع عميل',
      movementSupplierReturn: 'إرجاع للمورد',
      movementDisposal: 'إتلاف معتمد',
      movementAdjustment: 'تعديل مخزون',
      movementType: 'نوع الحركة',
      qtyDelta: 'التغير في الكمية',
      referenceNo: 'المرجع',
      actor: 'المستخدم',
      reason: 'البيان / السبب',
      customerReturnTitle: 'تسجيل مرتجع عميل',
      customerReturnSubtitle: 'عند إعادة كمية صالحة إلى تشغيلة نافدة، تتم إعادة تنشيط التشغيلة تلقائياً في المخزون النشط.',
      selectBatch: 'اختر التشغيلة',
      returnQty: 'الكمية المرتجعة',
      maxReturnableHint: 'الحد الأقصى القابل للإرجاع',
      refundToCustomer: 'المبلغ المسترد للعميل',
      returnReason: 'سبب الإرجاع',
      returnDate: 'تاريخ الإرجاع',
      confirmReturnBtn: 'تأكيد مرتجع العميل',
      returnSuccess: 'تم تسجيل مرتجع العميل وتحديث المخزون.',
      returnReactivatedSuccess: 'تم تسجيل مرتجع العميل وإعادة تنشيط التشغيلة المؤرشفة تلقائياً.',
      validationBatchExpired: 'لا يمكن إعادة تشغيلة منتهية الصلاحية إلى المخزون القابل للبيع.',
      validationExceedsReturnable: 'الكمية تتجاوز الرصيد القابل للإرجاع من هذا الإيصال.',
      validationInvalidQty: 'يجب أن تكون الكمية عدداً صحيحاً موجباً (1 على الأقل).',
      validationReasonRequired: 'يرجى إدخال سبب الإرجاع.',
      validationDateRequired: 'يرجى اختيار تاريخ صحيح.',
      validationDuplicate: 'تم إرسال هذا المرتجع مسبقاً.',
      customerReturnReasons: [
        'تعديل الوصفة الطبية',
        'استبدال عبوة أو تركيز خاطئ',
        'إرجاع عبوة سليمة غير مفتوحة',
      ],
    },
    expired: {
      title: 'إدارة الأدوية منتهية الصلاحية',
      subtitle: 'رصد التشغيلات المنتهية وإرجاعها للمورد وتسجيل الإتلاف المعتمد وحساب الخسائر المالية الفعلية',
      prototypeDisclaimer: 'هذه الوحدة نموذج أولي لإدارة المخزون والمحاسبة الصيدلانية، ولا تُعد إقراراً بالامتثال التنظيمي الرسمي.',
      pharmacistOnlyBanner: 'تقتصر عمليات الإرجاع للمورد وتسجيل الإتلاف على دور الصيدلي المسؤول فقط. يمكنك استعراض السجلات للقراءة فقط.',
      potentialLossCard: 'الخسارة المالية المحتملة',
      potentialLossHint: 'مخزون منتهي متبقٍ قيد المعالجة',
      recoveredRefundsCard: 'المبالغ المستردة من الموردين',
      recoveredRefundsHint: 'إجمالي التعويضات الفعلية المستلمة',
      finalizedLossCard: 'الخسائر الفعلية المحققة',
      finalizedLossHint: 'تكلفة الشراء الأصلية − تعويض المورد',
      activeExpiredCard: 'تشغيلات منتهية نشطة',
      activeExpiredHint: 'مستبعدة تلقائياً من البيع',
      searchPlaceholder: 'ابحث باسم الدواء أو الباركود أو التشغيلة أو المورد...',
      filterActive: 'المنتهية النشطة',
      filterAll: 'كل التشغيلات المنتهية',
      filterSettled: 'المكتملة المعالجة',
      medicine: 'الدواء',
      barcode: 'الباركود',
      batchNumber: 'رقم التشغيلة',
      supplier: 'المورد',
      expiryDate: 'تاريخ الانتهاء',
      remainingExpiredQty: 'الكمية المنتهية المتبقية',
      purchasePrice: 'سعر الشراء للوحدة',
      potentialLoss: 'الخسارة المحتملة',
      processedSummary: 'المعالَج',
      returnedQtyTag: 'مرتجع',
      disposedQtyTag: 'متلف',
      statusActiveExpired: 'منتهي الصلاحية — محظور البيع',
      statusPartiallyProcessed: 'تمت معالجته جزئياً',
      statusSettled: 'تمت تسويته بالكامل',
      returnToSupplier: 'إرجاع للمورد',
      recordDisposal: 'تسجيل إتلاف',
      settledLabel: 'مكتمل',
      pharmacistOnlyShort: 'للصيدلي فقط',
      returnModalTitle: 'إرجاع تشغيلة منتهية للمورد',
      returnModalSubtitle: 'سجّل الكمية المرتجعة للمورد ومبلغ التعويض الفعلي لحساب الخسارة الصافية بدقة.',
      disposalModalTitle: 'تسجيل عملية إتلاف معتمدة',
      disposalModalSubtitle: 'يسجّل هذا الإجراء عملية إتلاف معتمدة في السجل المحاسبي ولا يقدّم تعليمات إتلاف.',
      disposalConfirmTitle: 'تأكيد تسجيل الإتلاف',
      disposalConfirmDesc: 'سيتم خصم الكمية المحددة نهائياً من الرصيد المنتهي وتسجيل خسارة فعلية محققة في السجل الدائم والتقارير.',
      disposalConfirmCheckbox: 'أؤكد بصفتي صيدلياً مسؤولاً صحة بيانات سجل الإتلاف المعتمد.',
      operationQty: 'الكمية',
      maxQtyHint: 'الحد الأقصى المتاح للمعالجة',
      reasonLabel: 'السبب',
      reasonPlaceholder: 'اختر أو اكتب السبب...',
      notesLabel: 'ملاحظات / مرجع المستند (اختياري)',
      notesPlaceholder: 'رقم الإشعار الدائن أو تفاصيل المورد...',
      returnDate: 'تاريخ الإرجاع',
      disposalDate: 'تاريخ الإتلاف',
      actualRefundAmount: 'مبلغ الاسترداد الفعلي',
      maxRefundHint: 'الحد الأقصى (تكلفة الشراء)',
      originalPurchaseCost: 'تكلفة الشراء الأصلية',
      supplierCompensation: 'تعويض المورد المسترد',
      finalizedLossPreview: 'الخسارة الصافية المحققة',
      proceedToConfirm: 'متابعة للتأكيد',
      confirmDisposalAction: 'تأكيد وحفظ سجل الإتلاف',
      confirmReturnAction: 'حفظ عملية الإرجاع',
      backToEdit: 'رجوع للتعديل',
      returnReasons: [
        'إرجاع انتهاء صلاحية — تسوية المستودع',
        'اتفاقية استرجاع سنوية مع المورد',
        'توريد بصلاحية قصيرة',
        'سحب تشغيلة من الشركة المصنعة',
      ],
      disposalReasons: [
        'انتهاء صلاحية غير قابل للإرجاع',
        'تلف العبوة مع انتهاء الصلاحية',
        'انقطاع سلسلة التبريد / سوء التخزين',
        'خارج سياسة الاسترجاع للمورد',
      ],
      validationInvalidQty: 'يجب أن تكون الكمية عدداً صحيحاً موجباً (1 على الأقل).',
      validationExceedsRemaining: 'تتجاوز الكمية المدخلة الرصيد المنتهي المتبقي في التشغيلة.',
      validationNegativeRefund: 'لا يمكن أن يكون مبلغ التعويض سالباً.',
      validationRefundExceedsCost: 'لا يمكن أن يتجاوز مبلغ الاسترداد تكلفة الشراء الأصلية للكمية المحددة.',
      validationReasonRequired: 'يرجى تحديد أو إدخال سبب العملية.',
      validationDateRequired: 'يرجى إدخال تاريخ صحيح.',
      validationConfirmRequired: 'يرجى تحديد مربع تأكيد سجل الإتلاف المعتمد.',
      validationDuplicateOp: 'تم تسجيل عملية مطابقة للتو أو هناك عملية قيد التنفيذ.',
      validationPharmacistOnly: 'هذه العملية متاحة لدور الصيدلي المسؤول فقط.',
      validationAlreadySettled: 'لا توجد كمية منتهية متبقية لمعالجتها في هذه التشغيلة.',
      returnSuccess: 'تم تسجيل عملية الإرجاع للمورد وتحديث الخسارة المحققة.',
      disposalSuccess: 'تم توثيق سجل الإتلاف المعتمد في السجل الدائم.',
      noExpiredBatches: 'لا توجد تشغيلات منتهية ضمن هذا الفلتر',
      noExpiredBatchesHint: 'جميع التشغيلات النشطة في المخزون ذات صلاحية سارية.',
      historyTitle: 'السجل الدائم لعمليات الإرجاع والإتلاف',
      historySubtitle: 'تُحفظ جميع عمليات الإرجاع الجزئية والكلية وسجلات الإتلاف بشكل دائم دون حذف السجلات التاريخية.',
      filterAllOps: 'كل العمليات',
      filterReturns: 'مرتجعات الموردين',
      filterDisposals: 'سجلات الإتلاف',
      referenceNo: 'رقم المرجع',
      operationType: 'نوع العملية',
      typeReturn: 'إرجاع للمورد',
      typeDisposal: 'إتلاف معتمد',
      qty: 'الكمية',
      originalCost: 'تكلفة الشراء',
      refundAmount: 'التعويض المسترد',
      actualLoss: 'الخسارة المحققة',
      performedBy: 'بواسطة الصيدلي',
      operationDate: 'تاريخ العملية',
      noOperations: 'لا توجد عمليات إرجاع أو إتلاف مسجلة بعد.',
      manageExpiredAction: 'معالجة الانتهاء',
    },
    users: {
      title: 'المستخدمون',
      subtitle: 'إدارة حسابات الصيادلة وموظفي الصيدلية وصلاحياتهم',
      addUser: 'إضافة مستخدم جديد',
      editUser: 'تعديل المستخدم',
      fullName: 'الاسم الكامل',
      username: 'اسم المستخدم',
      password: 'كلمة المرور',
      role: 'الدور الوظيفي',
      licenseNo: 'رقم الترخيص / القيد',
      email: 'البريد الإلكتروني',
      phone: 'الهاتف',
      shift: 'الوردية',
      lastLogin: 'آخر دخول',
      pharmacistPerms: 'صلاحية كاملة: المخزون، البيع، اعتماد البدائل، التقارير، وإدارة المستخدمين',
      staffPerms: 'إجراء المبيعات وعرض وإدخال المخزون (صرف البدائل يتطلب تأكيد الصيدلي)',
      savedSuccess: 'تم تحديث بيانات المستخدم.',
      deletedSuccess: 'تم حذف المستخدم.',
      cannotDeleteSelf: 'لا يمكنك حذف حسابك النشط حالياً.',
      usernameExists: 'اسم المستخدم مسجل مسبقاً.',
      currentUserLabel: 'الحساب الحالي',
    },
  },
  en: {
    appName: 'Akıllı Eczane',
    appTagline: 'Pharmacy Stock & Sales System',
    nav: {
      dashboard: 'Overview',
      medicines: 'Medicines',
      stock: 'Stock Management',
      expired: 'Expired Stock',
      pos: 'Point of Sale',
      suppliers: 'Suppliers',
      alerts: 'Alerts',
      alternatives: 'Alternatives',
      reports: 'Reports',
      users: 'Users',
    },
    common: {
      search: 'Search',
      add: 'Add',
      edit: 'Edit',
      delete: 'Delete',
      save: 'Save',
      cancel: 'Cancel',
      confirm: 'Confirm',
      close: 'Close',
      actions: 'Actions',
      status: 'Status',
      active: 'Active',
      inactive: 'Inactive',
      all: 'All',
      yes: 'Yes',
      no: 'No',
      loading: 'Loading...',
      noResults: 'No records matched your search criteria.',
      resetFilters: 'Reset Filters',
      total: 'Total',
      date: 'Date',
      notes: 'Notes',
      logout: 'Log Out',
      resetDemoData: 'Reset Demo Data',
      resetDemoConfirm: 'Reset all changes and restore initial demo data?',
      currencySymbol: '₺',
      units: 'boxes',
      daysLeft: 'days left',
      expiredDaysAgo: 'days overdue',
      today: 'Today',
      exportCsv: 'Export CSV',
      printReceipt: 'Print Receipt',
      requiredField: 'This field is required',
    },
    categories: {
      analgesic: 'Analgesics & Antipyretics',
      antibiotic: 'Antibiotics',
      cardiovascular: 'Cardiovascular',
      gastrointestinal: 'Gastrointestinal',
      respiratory: 'Respiratory',
      vitamin: 'Vitamins & Supplements',
    },
    roles: {
      pharmacist: 'Responsible Pharmacist',
      staff: 'Pharmacy Technician / Staff',
    },
    paymentMethods: {
      cash: 'Cash',
      card: 'Credit Card',
      sgk: 'Insurance Co-pay (SGK)',
    },
    login: {
      title: 'Sign In',
      subtitle: 'Access pharmacy inventory, batch expiration tracking, and point of sale.',
      username: 'Username',
      password: 'Password',
      signIn: 'Sign In',
      demoCredentials: 'Demo Credentials',
      fillDemo: 'Fill Demo Credentials',
      invalidCredentials: 'Invalid username or password.',
      inactiveAccount: 'This user account is currently inactive.',
      welcomeBack: 'Welcome back',
      feature1: 'FEFO (First-Expired, First-Out) automated batch and expiry tracking',
      feature2: 'Active-ingredient matched alternative medicines with pharmacist sign-off',
      feature3: 'Real-time stock deduction, profit analytics, and CSV reporting',
    },
    dashboard: {
      title: 'Overview',
      subtitle: 'Daily sales performance, inventory health, and critical alerts',
      todaySales: "Today's Sales",
      totalStock: 'Valid Stock Units',
      activeAlerts: 'Active Alerts',
      monthlyProfit: 'Monthly Net Profit',
      salesCountLabel: 'transactions',
      skuCountLabel: 'medicines',
      criticalLabel: 'low stock & expiry',
      marginLabel: 'avg margin',
      revenueChartTitle: 'Revenue & Net Profit Analysis',
      revenueChartSubtitle: 'Real-time financial performance calculated from completed sales',
      dailyView: 'Last 7 Days',
      monthlyView: 'Last 6 Months',
      revenueLegend: 'Total Revenue',
      profitLegend: 'Net Profit',
      recentAlertsTitle: 'Priority Alerts',
      viewAllAlerts: 'All Alerts',
      recentSalesTitle: 'Recent Transactions',
      goToPos: 'New Sale',
      noAlerts: 'All stock levels and expiration dates are within healthy thresholds.',
      receipt: 'Receipt',
      cashier: 'Staff',
      amount: 'Amount',
      payment: 'Payment',
      expiredStockValue: 'Expired Stock Value',
      recoveredRefunds: 'Recovered Supplier Refunds',
      finalizedExpiryLosses: 'Finalized Expiry Losses',
      potentialLossNote: 'unrealized loss on remaining stock',
      refundOpsCount: 'supplier returns recovered',
      netAfterCompensation: 'net loss after compensation',
      manageExpired: 'Manage Expired',
    },
    medicines: {
      title: 'Medicines',
      subtitle: 'Barcode registry, active ingredients, pricing, and minimum stock levels',
      addMedicine: 'Add Medicine',
      editMedicine: 'Edit Medicine',
      searchPlaceholder: 'Search by name, barcode, or active ingredient...',
      barcode: 'Barcode',
      name: 'Medicine Name',
      activeIngredient: 'Active Ingredient',
      dosageForm: 'Dosage / Form',
      manufacturer: 'Manufacturer',
      category: 'Category',
      purchasePrice: 'Purchase Price',
      salePrice: 'Sale Price',
      stock: 'In Stock',
      minStock: 'Min Stock',
      prescription: 'Prescription',
      rxRequired: 'Rx Required',
      otc: 'OTC',
      shelf: 'Shelf',
      initialBatchQty: 'Initial Batch Quantity',
      initialBatchNo: 'Initial Batch Number',
      initialExpiry: 'Initial Batch Expiry',
      deleteConfirmTitle: 'Delete Medicine',
      deleteConfirmDesc: 'Are you sure you want to delete this medicine and all linked batches?',
      savedSuccess: 'Medicine record saved.',
      deletedSuccess: 'Medicine record deleted.',
      dosage: 'Dosage',
      form: 'Pharmaceutical Form',
      duplicateBarcode: 'A medicine with this barcode already exists.',
      duplicateNameDosage: 'A medicine with this name and dosage already exists.',
      invalidPrice: 'Prices cannot be negative.',
      availabilityStatus: 'Availability',
      statusInStock: 'In Stock',
      statusLowStock: 'Low Stock',
      statusOutOfStock: 'Out of Stock',
      viewHistory: 'History',
      expiredUnitsNote: 'expired',
    },
    stock: {
      title: 'Stock Management',
      subtitle: 'Batch numbers, expiration dates, and warehouse stock intake',
      addEntry: 'New Stock Entry',
      batchNumber: 'Batch No',
      medicine: 'Medicine',
      expiryDate: 'Expiry Date',
      quantity: 'Intake Qty',
      remaining: 'Remaining',
      remainingLabel: 'Remaining',
      originalLabel: 'Original',
      supplier: 'Supplier',
      entryDate: 'Entry Date',
      unitCost: 'Unit Cost',
      filterAll: 'All Batches',
      filterHealthy: 'Healthy',
      filterExpiring: 'Expiring Soon (≤90d)',
      filterLowStock: 'Low Stock',
      filterOutOfStock: 'Out of Stock',
      filterExpired: 'Expired',
      statusValid: 'Valid',
      statusHealthy: 'Healthy Stock',
      statusExpiring: 'Expiring Soon',
      statusLowStock: 'Low Stock',
      statusExpired: 'Expired',
      statusExpiredBlocked: 'Expired — Sale Blocked',
      statusDepleted: 'Depleted',
      statusOutOfStock: 'Out of Stock',
      entrySuccess: 'Stock intake recorded successfully.',
      removeBatchConfirm: 'Remove this batch from stock records?',
      batchRemoved: 'Batch removed.',
      selectMedicine: 'Select medicine',
      selectSupplier: 'Select supplier',
      searchPlaceholder: 'Search by medicine name, barcode, or batch number...',
      searchMedicinePlaceholder: 'Search or scan by name, barcode, or active ingredient...',
      selectedMedicineDetails: 'Selected Medicine Details (Read-Only)',
      changeMedicine: 'Change Medicine',
      medicineNotFound: 'No registered medicine matched your search.',
      addNewMedicineBtn: 'Add New Medicine',
      barcodeScannerHint: 'Supports keyboard-emulating barcode scanners (scan + Enter).',
      updateSalePrice: 'Update sale price',
      newSalePrice: 'New Sale Price',
      confirmSalePriceChange: 'Confirm applying new sale price to future sales',
      salePriceUpdatedNotice: 'Sale price updated for future sales (historical sales & batch costs unchanged).',
      salePriceConfirmedTag: 'Price Change Confirmed',
      validationSelectMedicine: 'Please select an existing medicine or add a new one.',
      validationBatchRequired: 'Batch number is required.',
      validationInvalidQty: 'Quantity must be a positive whole number (at least 1).',
      validationInvalidRemainingQty: 'Remaining quantity must be a whole number (0 or greater).',
      validationNegativePrice: 'Purchase price per unit cannot be negative.',
      validationInvalidSalePrice: 'Sale price must be greater than zero.',
      validationConfirmSalePrice: 'Please confirm the sale price change.',
      validationExpiredDate: 'Expiration date must be in the future.',
      batchSalePrice: 'Batch Sale Price',
      previousBatchSuggested: 'Previous batch prices were suggested automatically; you may edit them independently for this batch.',
      olderBatchesUnchangedHint: 'Prices entered here apply only to this batch and do not alter older batches.',
      batchPricingModeTitle: 'Batch-Based Sale Pricing (Configurable Mode)',
      batchPricingModeDesc: 'Configurable for different national pharmaceutical pricing regulations; when active, each batch sells at its own independent sale price.',
      batchPricingModeOn: 'Batch Pricing Active',
      batchPricingModeOff: 'Standard Medicine Price',
      lowBatchThresholdLabel: 'Low Batch Threshold',
      editBatchTitle: 'Edit Batch Details',
      editBatchHint: 'Changes apply only to this batch and never affect other batches or historical sales.',
      batchUpdated: 'Batch updated successfully.',
      legendTitle: 'Status Legend',
      legacyPriceNote: 'Legacy record — edit to confirm batch price',
      latestBatchRef: 'Latest Batch Price',
      historicalBatchLocked: 'Depleted, sold, or expired batch records cannot be permanently deleted and are preserved in archive.',
      activeInventoryTab: 'Active Inventory',
      archivedBatchesTab: 'Archived Batches',
      archivedSubtitle: 'Depleted and settled batches are archived automatically with full historical records preserved.',
      archiveFilterAll: 'All Archived',
      archiveFilterSoldOut: 'Sold Out / Depleted',
      archiveFilterExpiredSettled: 'Expired & Settled',
      archivedStatusDepleted: 'Depleted — Archived',
      archivedStatusSettled: 'Expired Settled — Archived',
      soldQtyLabel: 'Sold',
      returnedDisposedLabel: 'Returned / Disposed',
      archivedAtLabel: 'Archived At',
      outOfStockMedicinesTitle: 'Currently Out-of-Stock Medicines',
      medicineAvailability: 'Availability',
      totalSellableShort: 'Sellable Total',
      batchArchivedToast: 'Depleted batch was automatically moved to Archived Batches.',
      batchReactivatedToast: 'Batch stock restored via customer return and automatically reactivated.',
      noArchivedBatches: 'No archived batches matched your filter.',
      viewMedicineHistory: 'Medicine & Batch History',
    },
    pos: {
      title: 'Point of Sale',
      subtitle: 'Fast barcode lookup, cart checkout, and automatic FEFO stock deduction',
      searchPlaceholder: 'Scan barcode or search medicine / active ingredient...',
      cartTitle: 'Shopping Cart',
      emptyCart: 'Cart is empty',
      emptyCartHint: 'Select medicines from the catalog to build an order.',
      addToCart: 'Add to Cart',
      outOfStock: 'Out of Stock',
      viewAlternatives: 'Alternatives',
      inStock: 'In stock',
      customerName: 'Patient / Customer Name',
      walkInCustomer: 'Walk-in Customer',
      prescriptionNo: 'Prescription Ref (Optional)',
      discount: 'Discount (%)',
      paymentMethod: 'Payment Method',
      subtotal: 'Subtotal',
      discountAmount: 'Discount',
      grandTotal: 'Total Due',
      completeSale: 'Complete Sale',
      clearCart: 'Clear Cart',
      saleSuccessTitle: 'Sale Completed',
      saleSuccessDesc: 'Stock was automatically deducted from the earliest-expiring valid batches.',
      receiptNumber: 'Receipt No',
      fefoNotice: 'Deductions follow FEFO (First-Expired, First-Out) dispensing order.',
      insufficientStock: 'Insufficient valid stock available.',
      expiredOnlyWarning: 'Available batch is expired and cannot be dispensed.',
      substitutedTag: 'Substituted (Pharmacist Confirmed)',
      barcodeNotFound: 'No medicine matched the scanned barcode.',
      multiBatchBreakdown: 'Multi-Batch FEFO Price Breakdown',
      batchPriceRange: 'Batch range',
      batchLabel: 'Batch',
    },
    suppliers: {
      title: 'Suppliers',
      subtitle: 'Licensed pharmaceutical distributors, contacts, and order logs',
      addSupplier: 'Add Supplier',
      editSupplier: 'Edit Supplier',
      name: 'Company Name',
      contactPerson: 'Contact Person',
      phone: 'Phone',
      email: 'Email',
      city: 'City',
      taxId: 'Tax ID',
      categories: 'Supplied Categories',
      lastOrder: 'Last Order',
      recordOrder: 'Mark Order Today',
      orderRecorded: 'Last order date updated to today.',
      savedSuccess: 'Supplier record saved.',
      deletedSuccess: 'Supplier deleted.',
      deleteConfirm: 'Delete this supplier record?',
    },
    alerts: {
      title: 'Alerts',
      subtitle: 'Low inventory thresholds and upcoming batch expirations',
      filterAll: 'All Alerts',
      filterLowStock: 'Low Stock',
      filterExpiry: 'Expiration',
      lowStockTitle: 'Low & Critical Stock Alerts',
      expiryTitle: 'Batch Expiration Alerts',
      criticalOutOfStock: 'Out of Stock',
      belowMinimum: 'Below Minimum',
      alreadyExpired: 'Expired',
      expiringSoon: 'Expiring Soon',
      currentStock: 'Valid Stock',
      minThreshold: 'Min Threshold',
      restockAction: 'Add Stock',
      checkAlternatives: 'Check Alternatives',
      allClearTitle: 'No active alerts',
      allClearDesc: 'No low stock or expiration risks found for this filter.',
      batchInfo: 'Batch',
    },
    alternatives: {
      title: 'Alternative Medicines',
      subtitle: 'Therapeutic equivalents matched by active ingredient and dosage',
      searchPlaceholder: 'Search by medicine name or active ingredient...',
      warningTitle: 'Pharmacist Confirmation Required',
      warningBody:
        'Before substituting any prescribed or requested product, a licensed pharmacist must verify identical active ingredient, strength, dosage form, and patient contraindications.',
      confirmCheckbox: 'I have verified bioequivalence and approve this substitution as the responsible pharmacist.',
      pharmacistConfirmedBadge: 'Pharmacist Confirmed',
      originalMedicine: 'Reference Medicine',
      equivalentGroup: 'Equivalent Active Ingredient Group',
      availableAlternatives: 'Equivalent Options',
      priceDiff: 'Price Diff',
      addSubstituteToCart: 'Add Alternative to Cart',
      confirmationRequiredToast: 'Please check the Pharmacist Confirmation box above first.',
      addedToCartToast: 'Alternative added to cart with pharmacist confirmation.',
      noEquivalents: 'No equivalent medicine group matched your search.',
      sameActiveIngredient: 'Shared Active Ingredient',
    },
    reports: {
      title: 'Reports',
      subtitle: 'Daily and monthly sales trends, expiry losses, profit margins, and CSV export',
      dailyTab: 'Daily Performance',
      monthlyTab: 'Monthly Performance',
      totalRevenue: 'Total Revenue',
      totalCost: 'Total Cost',
      netProfit: 'Net Profit (After Expiry Loss)',
      grossSalesProfit: 'Gross Sales Profit',
      expiryLosses: 'Finalized Expiry Losses',
      recoveredRefunds: 'Recovered Supplier Refunds',
      adjustedNetProfit: 'Net Profit (After Expiry Losses)',
      potentialExpiryValue: 'Pending Potential Expiry Risk',
      profitMargin: 'Profit Margin',
      totalTransactions: 'Transactions',
      avgBasket: 'Avg Basket',
      chartTitleDaily: 'Last 14 Days Revenue & Net Profit',
      chartTitleMonthly: 'Last 6 Months Revenue & Net Profit',
      topMedicinesTitle: 'Top Selling Medicines',
      salesHistoryTitle: 'Detailed Sales Ledger',
      expiryHistoryTitle: 'Period Expiry Returns & Disposals',
      qtySold: 'Qty Sold',
      revenue: 'Revenue',
      profit: 'Profit',
      csvExported: 'Financial report exported as CSV.',
      periodNetProfitNote: 'Finalized expiry losses (purchase cost − supplier compensation) reduce net profit; pending potential loss is shown separately to prevent double counting.',
      customTab: 'Custom Date Range',
      allTimeTab: 'All Time',
      startDate: 'From',
      endDate: 'To',
      bestSellingTitle: 'Best-Selling Medicines',
      mostProfitableTitle: 'Most Profitable Medicines',
      medicinePerformanceTitle: 'Medicine Performance & Batch Breakdown',
      medicinePerformanceSubtitle: 'Historical revenue and gross profit are calculated strictly from the actual purchase and sale prices recorded on each sold batch.',
      searchMedicinePlaceholder: 'Search medicine name or barcode...',
      purchasedQty: 'Purchased',
      netSoldQty: 'Net Sold',
      sellableStock: 'Sellable Stock',
      cogs: 'COGS',
      grossProfit: 'Gross Profit',
      expiredLoss: 'Expiry Loss',
      supplierRefunds: 'Supplier Refunds',
      batchBreakdownTitle: 'Batch-by-Batch Sales & Profit Breakdown',
      customerReturned: 'Cust. Return',
      supplierReturned: 'Supp. Return',
      disposed: 'Disposed',
      currentQty: 'Remaining',
      customerReturnAction: 'Customer Return',
      customerReturnsTitle: 'Period Customer Returns',
      openFullHistory: 'Full History',
      legacyUnlinkedBatch: 'Historical Receipt',
    },
    history: {
      title: 'Medicine Lifecycle & Batch History',
      subtitle: 'Active, depleted, and expired batches alongside sales, customer returns, and stock movement history',
      tabActiveBatches: 'Active Batches',
      tabArchivedBatches: 'Depleted (Archived)',
      tabExpiredBatches: 'Expired Batches',
      tabSalesHistory: 'Sales History',
      tabMovements: 'Stock Movements',
      noActiveBatches: 'No active valid batches for this medicine.',
      noArchivedBatches: 'No depleted archived batches for this medicine.',
      noExpiredBatches: 'No expired batch records for this medicine.',
      noSalesHistory: 'No recorded sales found for this medicine.',
      noMovements: 'No stock movement history recorded for this medicine.',
      movementIntake: 'Stock Intake',
      movementSale: 'Sale Deduction',
      movementCustomerReturn: 'Customer Return',
      movementSupplierReturn: 'Supplier Return',
      movementDisposal: 'Authorized Disposal',
      movementAdjustment: 'Stock Adjustment',
      movementType: 'Movement Type',
      qtyDelta: 'Qty Change',
      referenceNo: 'Reference',
      actor: 'Performed By',
      reason: 'Reason / Notes',
      customerReturnTitle: 'Record Customer Return',
      customerReturnSubtitle: 'Restoring valid sellable units to a depleted batch automatically reactivates it in Active Inventory.',
      selectBatch: 'Target Batch',
      returnQty: 'Return Quantity',
      maxReturnableHint: 'Maximum returnable quantity',
      refundToCustomer: 'Refund Amount',
      returnReason: 'Return Reason',
      returnDate: 'Return Date',
      confirmReturnBtn: 'Confirm Customer Return',
      returnSuccess: 'Customer return recorded and inventory updated.',
      returnReactivatedSuccess: 'Customer return recorded and depleted batch automatically reactivated.',
      validationBatchExpired: 'Expired batches cannot be restored to sellable inventory.',
      validationExceedsReturnable: 'Return quantity exceeds the remaining returnable units for this receipt.',
      validationInvalidQty: 'Return quantity must be a positive whole number (at least 1).',
      validationReasonRequired: 'Please enter a return reason.',
      validationDateRequired: 'Please select a valid return date.',
      validationDuplicate: 'This customer return was already submitted.',
      customerReturnReasons: [
        'Prescription Modified by Physician',
        'Incorrect Box / Strength Return',
        'Unopened Pack Customer Return',
      ],
    },
    expired: {
      title: 'Expired Medicines Management',
      subtitle: 'Track expired batches, record supplier returns and authorized disposals, and reconcile actual financial losses',
      prototypeDisclaimer: 'This module models pharmacy inventory and loss accounting in a prototype workflow and does not claim regulatory compliance.',
      pharmacistOnlyBanner: 'Return to Supplier and Record Disposal actions are restricted to the Responsible Pharmacist role. You currently have read-only access.',
      potentialLossCard: 'Potential Financial Loss',
      potentialLossHint: 'unresolved expired stock value',
      recoveredRefundsCard: 'Recovered Supplier Refunds',
      recoveredRefundsHint: 'actual compensation received',
      finalizedLossCard: 'Finalized Expiry Losses',
      finalizedLossHint: 'purchase cost − supplier compensation',
      activeExpiredCard: 'Active Expired Batches',
      activeExpiredHint: 'excluded from sellable stock',
      searchPlaceholder: 'Search by medicine, barcode, batch number, or supplier...',
      filterActive: 'Active Expired',
      filterAll: 'All Expired Batches',
      filterSettled: 'Fully Processed',
      medicine: 'Medicine',
      barcode: 'Barcode',
      batchNumber: 'Batch No',
      supplier: 'Supplier',
      expiryDate: 'Expiry Date',
      remainingExpiredQty: 'Remaining Expired Qty',
      purchasePrice: 'Purchase Price',
      potentialLoss: 'Potential Loss',
      processedSummary: 'Processed',
      returnedQtyTag: 'Returned',
      disposedQtyTag: 'Disposed',
      statusActiveExpired: 'Expired — Sale Excluded',
      statusPartiallyProcessed: 'Partially Processed',
      statusSettled: 'Fully Returned / Disposed',
      returnToSupplier: 'Return to Supplier',
      recordDisposal: 'Record Disposal',
      settledLabel: 'Settled',
      pharmacistOnlyShort: 'Pharmacist Only',
      returnModalTitle: 'Return Expired Stock to Supplier',
      returnModalSubtitle: 'Record the returned quantity and actual supplier refund to compute finalized net loss.',
      disposalModalTitle: 'Record Authorized Disposal',
      disposalModalSubtitle: 'This records an authorized disposal operation in inventory and financial history without providing disposal instructions.',
      disposalConfirmTitle: 'Confirm Disposal Record',
      disposalConfirmDesc: 'The selected quantity will be permanently deducted from remaining expired stock and recorded as a finalized inventory loss.',
      disposalConfirmCheckbox: 'As the responsible pharmacist, I confirm this authorized disposal record.',
      operationQty: 'Quantity',
      maxQtyHint: 'Maximum remaining quantity',
      reasonLabel: 'Reason',
      reasonPlaceholder: 'Select or enter a reason...',
      notesLabel: 'Notes / Reference (Optional)',
      notesPlaceholder: 'Credit memo, supplier agreement, or internal reference...',
      returnDate: 'Return Date',
      disposalDate: 'Disposal Date',
      actualRefundAmount: 'Actual Refund Amount',
      maxRefundHint: 'Maximum (batch purchase cost)',
      originalPurchaseCost: 'Original Purchase Cost',
      supplierCompensation: 'Supplier Compensation',
      finalizedLossPreview: 'Finalized Net Loss',
      proceedToConfirm: 'Review & Confirm',
      confirmDisposalAction: 'Confirm & Save Disposal',
      confirmReturnAction: 'Save Supplier Return',
      backToEdit: 'Back to Edit',
      returnReasons: [
        'Expired Stock — Supplier Credit Agreement',
        'Seasonal Return Authorization',
        'Short-Dated Delivery Return',
        'Manufacturer Batch Recall Return',
      ],
      disposalReasons: [
        'Non-Returnable Shelf Expiration',
        'Damaged Packaging & Expired',
        'Cold Chain / Storage Excursion',
        'Outside Supplier Return Window',
      ],
      validationInvalidQty: 'Quantity must be a positive whole number (at least 1).',
      validationExceedsRemaining: 'Entered quantity exceeds the remaining expired stock on this batch.',
      validationNegativeRefund: 'Refund amount cannot be negative.',
      validationRefundExceedsCost: 'Refund amount cannot exceed the original purchase cost for the selected units.',
      validationReasonRequired: 'Please select or enter a reason.',
      validationDateRequired: 'Please select a valid date.',
      validationConfirmRequired: 'Please check the disposal confirmation box.',
      validationDuplicateOp: 'An identical operation was just submitted or is already in progress.',
      validationPharmacistOnly: 'Only the Responsible Pharmacist role can perform this action.',
      validationAlreadySettled: 'No remaining expired quantity left on this batch.',
      returnSuccess: 'Supplier return and refund recorded in permanent history.',
      disposalSuccess: 'Authorized disposal and finalized loss recorded in permanent history.',
      noExpiredBatches: 'No expired batches matched this filter',
      noExpiredBatchesHint: 'All active batches in inventory have valid expiration dates.',
      historyTitle: 'Permanent Return & Disposal History',
      historySubtitle: 'All partial or full supplier returns and disposal records are permanently retained without deleting batch history.',
      filterAllOps: 'All Operations',
      filterReturns: 'Supplier Returns',
      filterDisposals: 'Disposals',
      referenceNo: 'Reference',
      operationType: 'Operation',
      typeReturn: 'Supplier Return',
      typeDisposal: 'Authorized Disposal',
      qty: 'Qty',
      originalCost: 'Purchase Cost',
      refundAmount: 'Refund',
      actualLoss: 'Finalized Loss',
      performedBy: 'Pharmacist',
      operationDate: 'Date',
      noOperations: 'No supplier return or disposal records logged yet.',
      manageExpiredAction: 'Process Expiry',
    },
    users: {
      title: 'Users',
      subtitle: 'Pharmacist and pharmacy staff role & access management',
      addUser: 'Add User',
      editUser: 'Edit User',
      fullName: 'Full Name',
      username: 'Username',
      password: 'Password',
      role: 'Role',
      licenseNo: 'License / Reg No',
      email: 'Email',
      phone: 'Phone',
      shift: 'Shift',
      lastLogin: 'Last Login',
      pharmacistPerms: 'Full access: Inventory, POS, substitution sign-off, reports, and user management',
      staffPerms: 'POS checkout and stock intake (medicine substitution requires pharmacist confirmation)',
      savedSuccess: 'User account saved.',
      deletedSuccess: 'User account deleted.',
      cannotDeleteSelf: 'You cannot delete the currently signed-in account.',
      usernameExists: 'This username is already taken.',
      currentUserLabel: 'Current User',
    },
  },
};

export function formatCurrency(amount: number): string {
  return `₺${amount.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(isoOrDate: string, lang: Language): string {
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  const locale = lang === 'ar' ? 'ar-EG' : lang === 'en' ? 'en-GB' : 'tr-TR';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatDateTime(iso: string, lang: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const locale = lang === 'ar' ? 'ar-EG' : lang === 'en' ? 'en-GB' : 'tr-TR';
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

import { useStore } from "./store";

export const translations = {
  en: {
    // Sidebar & Navigation
    dashboard: "Dashboard",
    waiters: "Waiters",
    customerOrders: "Customer Orders",
    kitchenTickets: "Kitchen Tickets",
    waiterTickets: "Waiter Tickets",
    history: "Order History",
    settings: "Settings",
    printerSettings: "Printer Setup",
    
    // Common
    unassigned: "Unassigned",
    unpaid: "UNPAID",
    paid: "PAID",
    order: "Order",
    item: "Item",
    time: "Time",
    waiter: "Waiter",
    source: "Source",
    total: "Total",
    searchPlaceholder: "Search by #, item or waiter...",
    noTicketsYet: "No tickets yet",
    etb: "ETB",
    back: "Back",
    cancel: "Cancel",
    remove: "Remove",
    edit: "Edit",
    active: "Active",
    inactive: "Inactive",

    // Dashboard
    todaysSales: "Today's Sales",
    ordersToday: "Orders Today",
    activeWaiters: "Active Waiters",
    liveOverview: "Live overview of your restaurant.",
    latestOrders: "Latest Orders",
    viewAll: "View all",
    noOrdersYetSelectWaiter: "No orders yet. Select a waiter to start.",
    goToWaiters: "Go to Waiters →",
    quickActions: "Quick Actions",
    takeWaiterOrder: "Take Waiter Order",
    customerOrder: "Customer Order",
    unassignedOrdersCount: "{count} unassigned order(s)",
    assignNow: "Assign now →",
    
    // Waiters
    manageStaff: "Manage your staff and orders.",
    newWaiter: "New Waiter",
    waiterName: "Waiter Name",
    addWaiter: "Add Waiter",
    noWaitersAdded: "No waiters added yet.",
    selectWaiterToView: "Select a waiter to view details.",
    totalSales: "Total Sales",
    totalOrders: "Total Orders",
    newOrder: "New Order",
    autoPrintOnTap: "Auto-print on tap",
    noOrdersFound: "No orders found.",
    waiterNotFound: "Waiter not found.",

    // Customer Orders
    directCounterOrders: "Direct counter orders.",
    historyTab: "History",
    noCustomerOrdersYet: "No customer orders yet.",
    assignWaiter: "Assign Waiter",
    selectWaiter: "Select Waiter",
    assign: "Assign",

    // Kitchen Tickets
    minimalLayout: "Minimal layout for the kitchen.",
    ticketsTotal: "{count} tickets total",
    searchByNumOrItem: "Search by # or item...",
    
    // Waiter Tickets
    receiptsWithPrices: "Receipts with prices and totals",
    directWaiter: "Direct Waiter",
    assigned: "Assigned",
    customer: "Customer",

    // History
    checklistByWaiter: "Checklist by waiter with totals.",
    unassignedOrders: "Unassigned Orders",
    totalOrdersCount: "{count} total orders",
    revenueAmount: "{amount} ETB revenue",
    noOrdersAssignedTo: "No orders assigned to {name}",

    // Printer Settings
    bluetoothSetup: "Bluetooth thermal printer setup",
    connected: "Connected",
    disconnected: "Disconnected",
    noPrinterPaired: "No printer paired",
    webBluetoothNotSupported: "Web Bluetooth not supported",
    webBluetoothTip: "Use Chrome on Windows/Android. The app will fall back to browser print dialog.",
    connectPrinter: "Connect Printer",
    reconnectPrinter: "Reconnect Printer",
    testPrint: "Test Print",
    disconnect: "Disconnect",
    setupTips: "Setup Tips",
    tip1: "Make sure printer is powered on and in pairing mode",
    tip2: "Use Chrome browser on Windows or Android",
    tip3: "For silent printing, launch Chrome with --kiosk-printing flag",
    tip4: "If test works but orders don't — disconnect and reconnect",
    printing: "Printing...",
    connecting: "Connecting...",

    // Settings
    configureMenu: "Configure menu item prices",
    foodItemPrices: "Food Item Prices",
    priceEditTip: "Click any price field, type the new amount, and click away to save. Changes apply immediately.",

    // Receipt / Ticket
    reprintTicket: "Reprint Ticket",
    cutHere: "CUT HERE",
    sendToKitchen: "SEND TO KITCHEN",
    orderNumber: "Order Number",
    recentOrders: "Recent Orders",

    // Food items
    "food_raw-1": "1 Raw Meat",
    "food_raw-h": "1/2 Raw Meat",
    "food_cooked-1": "1 Cooked Meat",
    "food_cooked-h": "1/2 Cooked Meat",
    "food_special": "Special",
    "food_kitfo": "Kitfo",
    "food_dulet": "Dulet",
    "food_senber-h": "1/2 Senber",
    "food_senber-q": "1/4 Senber",
    "food_combo": "Combo",

    // Mark Paid
    markAllPaid: "Mark All Paid",
    markAllUnpaid: "Mark All Unpaid",
    markPaid: "Mark Paid",
    selectAll: "Select All",
    paidCount: "{paid}/{total} paid",
  },
  am: {
    // Sidebar & Navigation
    dashboard: "ዳሽቦርድ",
    waiters: "ዌተሮች",
    customerOrders: "የደንበኛ ትዕዛዞች",
    kitchenTickets: "የኩሽና ቲኬት",
    waiterTickets: "የዌተር ቲኬት",
    history: "የትዕዛዝ ታሪክ",
    settings: "ማስተካከያ",
    printerSettings: "ብሉቱዝ ፕሪንተር",
    
    // Common
    unassigned: "ያልተመደበ",
    unpaid: "ያልተከፈለ",
    paid: "የተከፈለ",
    order: "ትዕዛዝ",
    item: "ምግብ",
    time: "ሰዓት",
    waiter: "ዌተር",
    source: "ምንጭ",
    total: "ድምር",
    searchPlaceholder: "በቁጥር፣ በምግብ ወይም በዌተር ይፈልጉ...",
    noTicketsYet: "ምንም ቲኬት የለም",
    etb: "ብር",
    back: "ተመለስ",
    cancel: "ሰርዝ",
    remove: "አጥፋ",
    edit: "አስተካክል",
    active: "ንቁ",
    inactive: "እንቅስቃሴ-አልባ",

    // Dashboard
    todaysSales: "ጠቅላላ ሽያጭ",
    ordersToday: "ጠቅላላ ትዕዛዞች",
    activeWaiters: "ንቁ ዌተሮች",
    liveOverview: "የምግብ ቤቱ አጠቃላይ እይታ",
    latestOrders: "የቅርብ ትዕዛዞች",
    viewAll: "ሁሉንም እይ",
    noOrdersYetSelectWaiter: "ምንም ትዕዛዝ የለም። ለመጀመር ዌተር ይምረጡ።",
    goToWaiters: "ወደ ዌተሮች ሂድ →",
    quickActions: "ፈጣን እርምጃዎች",
    takeWaiterOrder: "የዌተር ትዕዛዝ ተቀበል",
    customerOrder: "የደንበኛ ትዕዛዝ",
    unassignedOrdersCount: "{count} ያልተመደቡ ትዕዛዞች",
    assignNow: "አሁን መድብ →",
    
    // Waiters
    manageStaff: "ሰራተኞችን እና ትዕዛዞችን ያስተዳድሩ",
    newWaiter: "አዲስ ዌተር",
    waiterName: "የዌተር ስም",
    addWaiter: "ዌተር ጨምር",
    noWaitersAdded: "ምንም ዌተር አልተጨመረም",
    selectWaiterToView: "ዝርዝሮችን ለማየት ዌተር ይምረጡ",
    totalSales: "ጠቅላላ ሽያጭ",
    totalOrders: "ጠቅላላ ትዕዛዞች",
    newOrder: "አዲስ ትዕዛዝ",
    autoPrintOnTap: "ሲነካ በራሱ ፕሪንት ያደርጋል",
    noOrdersFound: "ምንም ትዕዛዝ አልተገኘም",
    waiterNotFound: "ዌተሩ አልተገኘም",

    // Customer Orders
    directCounterOrders: "ከካውንተር የሚታዘዙ ትዕዛዞች",
    historyTab: "ታሪክ",
    noCustomerOrdersYet: "ምንም የደንበኛ ትዕዛዝ የለም",
    assignWaiter: "ዌተር መድብ",
    selectWaiter: "ዌተር ይምረጡ",
    assign: "መድብ",

    // Kitchen Tickets
    minimalLayout: "ለኩሽና የተዘጋጀ እይታ",
    ticketsTotal: "በአጠቃላይ {count} ቲኬቶች",
    searchByNumOrItem: "በቁጥር ወይም በምግብ ይፈልጉ...",
    
    // Waiter Tickets
    receiptsWithPrices: "ደረሰኞች ከዋጋ እና ድምር ጋር",
    directWaiter: "ቀጥታ ዌተር",
    assigned: "የተመደበ",
    customer: "ደንበኛ",

    // History
    checklistByWaiter: "የትዕዛዝ ዝርዝር በዌተር ከነድምሩ",
    unassignedOrders: "ያልተመደቡ ትዕዛዞች",
    totalOrdersCount: "በአጠቃላይ {count} ትዕዛዞች",
    revenueAmount: "{amount} ብር ገቢ",
    noOrdersAssignedTo: "ለ {name} የተመደበ ትዕዛዝ የለም",

    // Printer Settings
    bluetoothSetup: "የብሉቱዝ ፕሪንተር ማስተካከያ",
    connected: "ተገናኝቷል",
    disconnected: "ተቋርጧል",
    noPrinterPaired: "ምንም ፕሪንተር አልተገናኘም",
    webBluetoothNotSupported: "ብሉቱዝ በዚህ ብሮውዘር ላይ አይሰራም",
    webBluetoothTip: "በዊንዶውስ ወይም አንድሮይድ ላይ ክሮም ይጠቀሙ። መተግበሪያው ወደ ብሮውዘር ፕሪንት ይዘዋወራል።",
    connectPrinter: "ፕሪንተር አገናኝ",
    reconnectPrinter: "ፕሪንተር እንደገና አገናኝ",
    testPrint: "የሙከራ ፕሪንት",
    disconnect: "አቋርጥ",
    setupTips: "የአጠቃቀም ምክሮች",
    tip1: "ፕሪንተሩ መብራቱን እና ለግንኙነት ዝግጁ መሆኑን ያረጋግጡ",
    tip2: "በዊንዶውስ ወይም አንድሮይድ ላይ ክሮም ብሮውዘርን ይጠቀሙ",
    tip3: "ያለማረጋገጫ ፕሪንት ለማድረግ፣ ክሮምን በ --kiosk-printing ይክፈቱ",
    tip4: "ሙከራው ሰርቶ ትዕዛዞች ካልሰሩ — ግንኙነቱን አቋርጠው እንደገና ያገናኙ",
    printing: "ፕሪንት በማድረግ ላይ...",
    connecting: "በማገናኘት ላይ...",

    // Settings
    configureMenu: "የምግብ ዋጋዎችን ያስተካክሉ",
    foodItemPrices: "የምግብ ዋጋዎች",
    priceEditTip: "ማንኛውንም የዋጋ ቦታ ይጫኑ፣ አዲሱን ዋጋ ያስገቡ፣ እና ለማስቀመጥ ሌላ ቦታ ይጫኑ። ለውጦች ወዲያውኑ ይተገበራሉ።",

    // Receipt / Ticket
    reprintTicket: "ቲኬት እንደገና አትም",
    cutHere: "ከዚህ ቁረጥ",
    sendToKitchen: "ወደ ኩሽና ላክ",
    orderNumber: "የትዕዛዝ ቁጥር",
    recentOrders: "የቅርብ ትዕዛዞች",

    // Food items
    "food_raw-1": "1 ጥሬ ስጋ",
    "food_raw-h": "1/2 ጥሬ ስጋ",
    "food_cooked-1": "1 ጥብስ",
    "food_cooked-h": "1/2 ጥብስ",
    "food_special": "ስፔሻል",
    "food_kitfo": "ክትፎ",
    "food_dulet": "ዱለት",
    "food_senber-h": "1/2 ሰንበር",
    "food_senber-q": "1/4 ሰንበር",
    "food_combo": "ኮምቦ",

    // Mark Paid
    markAllPaid: "ሁሉንም ከፍሏል",
    markAllUnpaid: "ሁሉንም ያልከፈለ",
    markPaid: "ከፍሏል ምልክት አድርግ",
    selectAll: "ሁሉንም ምረጥ",
    paidCount: "{paid}/{total} ከፍሏል",
  }
};

export type TranslationKey = keyof typeof translations.en;

export function useTranslation() {
  const language = useStore((s) => s.language);
  const t = (key: TranslationKey, params?: Record<string, string | number>) => {
    const dict = (translations[language as keyof typeof translations] || translations.en) as any;
    let text = dict[key] || translations.en[key] || String(key);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        text = text.replace(`{${k}}`, String(v));
      });
    }
    return text;
  };
  return { t, language };
}

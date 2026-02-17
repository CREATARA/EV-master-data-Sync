// EV Vehicle Master Data Sync - Google Apps Script
// EVENT-DRIVEN REAL-TIME VERSION - FIXED FOR DYNAMODB TYPES
// For Creatara Mobility Electric Vehicle Management System
// Configured for Production API: 7sq2mm2c13.execute-api.ap-south-1.amazonaws.com

// Configuration - UPDATED FOR EVENT-DRIVEN SYNC
const CONFIG = {
  AWS_API_URL: 'https://7sq2mm2c13.execute-api.ap-south-1.amazonaws.com/prod/masterdata',
  BASE_URL: 'https://7sq2mm2c13.execute-api.ap-south-1.amazonaws.com/prod',
  
  // SHEET NAMES FOR MERGE LOGIC - UPDATED TO MATCH YOUR SHEETS
  SALES_SHEET: 'User Database',        // Customer data sheet (Sales Team)
  PRODUCTION_SHEET: 'Vehicle Database', // Vehicle specifications sheet (Production Team)
  MASTER_SHEET: 'Master Data',         // Consolidated output sheet
  LOG_SHEET: 'Sync Logs',
  CHANGE_LOG_SHEET: 'Data Change Log', // NEW: Track data changes
  
  BATCH_SIZE: 10,
  RETRY_COUNT: 3,
  EMAIL_NOTIFICATIONS: null // REMOVED: No email notifications for efficiency
};

// ========================================
// EVENT-DRIVEN REAL-TIME SYNC FUNCTIONS
// ========================================

/**
 * Setup event-driven sync - CORRECTED VERSION
 * Only syncs when data actually changes in User or Vehicle Database
 */
function setupEventDrivenSync() {
  console.log('[Setup] Configuring event-driven real-time sync');
  
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Delete ALL existing triggers first
  ScriptApp.getProjectTriggers().forEach(trigger => {
    ScriptApp.deleteTrigger(trigger);
  });
  
  // Create onChange trigger - CORRECTED SYNTAX
  ScriptApp.newTrigger('onDataChanged')
    .forSpreadsheet(ss)  // ✅ FIXED: Use .forSpreadsheet() instead of .for()
    .onChange()
    .create();
  
  // Create onEdit trigger - CORRECTED SYNTAX  
  ScriptApp.newTrigger('onDataEdited')
    .forSpreadsheet(ss)  // ✅ FIXED: Use .forSpreadsheet() instead of .for()
    .onEdit()
    .create();
  
  console.log('[Setup] Event-driven triggers created successfully');
  console.log('[Setup] Real-time sync enabled for User Database and Vehicle Database');
  console.log('[Setup] Change tracking enabled in Data Change Log sheet');
}

/**
 * Handle onChange events - fires when data is added/deleted/moved
 */
function onDataChanged(e) {
  try {
    console.log('[Trigger] onChange event detected - evaluating sync requirement');
    
    // Small delay to handle multiple rapid changes
    Utilities.sleep(1000);
    
    // Check if the change happened in our target sheets
    const activeSheet = e.source.getActiveSheet();
    const sheetName = activeSheet.getName();
    
    if (sheetName === CONFIG.SALES_SHEET || sheetName === CONFIG.PRODUCTION_SHEET) {
      console.log(`[Sync] Data structure change in "${sheetName}" - initiating sync`);
      
      // Store the change info for tracking
      logDataChange('STRUCTURE_CHANGE', sheetName, 'Data added/deleted/moved', 'SYNC_TRIGGERED');
      
      // Run complete merge and sync
      mergeAndSyncToAWS();
      
    } else {
      console.log(`[Info] Change in "${sheetName}" - skipping sync (not a monitored sheet)`);
    }
    
  } catch (error) {
    console.error('[Error] onChange trigger failed:', error);
    logError(error);
  }
}

/**
 * Handle onEdit events - fires when user edits cell values
 */
function onDataEdited(e) {
  try {
    const editedSheet = e.source.getActiveSheet().getName();
    const editedRange = e.range.getA1Notation();
    const newValue = e.value || '';
    const oldValue = e.oldValue || '';
    
    console.log(`[Edit] Data modified in "${editedSheet}" at ${editedRange}`);
    
    // Only process edits in our target sheets
    if (editedSheet === CONFIG.SALES_SHEET || editedSheet === CONFIG.PRODUCTION_SHEET) {
      
      // Skip if it's just a header row edit
      if (e.range.getRow() <= (editedSheet === CONFIG.SALES_SHEET ? 2 : 3)) {
        console.log('[Info] Header row modified - skipping sync');
        return;
      }
      
      console.log(`[Edit] ${editedSheet}[${editedRange}]: "${oldValue}" -> "${newValue}"`);
      
      // Store the change info for tracking
      logDataChange('CELL_EDIT', editedSheet, `${editedRange}: "${oldValue}" → "${newValue}"`, 'SYNC_TRIGGERED');
      
      // Small delay to handle multiple rapid edits
      Utilities.sleep(2000);
      
      // Run complete merge and sync
      console.log('[Sync] Triggering immediate sync due to data edit');
      mergeAndSyncToAWS();
      
    } else {
      console.log(`[Info] Edit in "${editedSheet}" - no sync needed (not a target sheet)`);
    }
    
  } catch (error) {
    console.error('[Error] onEdit trigger failed:', error);
    logError(error);
  }
}

/**
 * Log data changes - OPTIMIZED for space efficiency
 */
function logDataChange(changeType, sheetName, details, actionTaken) {
  try {
    const changeLogSheet = getOrCreateChangeLogSheet();
    
    // Get current row count to manage size
    const currentRows = changeLogSheet.getLastRow();
    
    // Auto-cleanup: Keep only last 100 entries
    if (currentRows > 101) { // 100 data rows + 1 header
      const rowsToDelete = currentRows - 101;
      changeLogSheet.deleteRows(2, rowsToDelete); // Delete oldest entries
      console.log(`[Info] Cleaned up ${rowsToDelete} old change log entries`);
    }
    
    // Compact the details to save space
    const compactDetails = compactString(details, 50); // Max 50 chars
    
    changeLogSheet.appendRow([
      new Date(),
      changeType.substr(0, 15), // Limit to 15 chars
      sheetName.substr(0, 20),   // Limit to 20 chars
      compactDetails,
      actionTaken.substr(0, 15), // Limit to 15 chars
      'ED' // Abbreviated: Event Driven
    ]);
    
    console.log(`[Info] Logged ${changeType}`);
    
  } catch (error) {
    console.error('[Error] Failed to log data change:', error);
  }
}


/**
 * Create optimized change log sheet
 */
function getOrCreateChangeLogSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.CHANGE_LOG_SHEET);
  
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.CHANGE_LOG_SHEET);
    
    // Optimized headers (shorter names)
    sheet.getRange('A1:F1').setValues([[
      'Time', 'Type', 'Sheet', 'Details', 'Action', 'Method'
    ]]);
    
    // Styling and setup
    sheet.getRange('A1:F1')
      .setFontWeight('bold')
      .setBackground('#fff2cc')
      .setFontSize(10); // Smaller font
    
    sheet.setFrozenRows(1);
    
    // Set column widths for space optimization
    sheet.setColumnWidth(1, 130); // Time
    sheet.setColumnWidth(2, 80);  // Type
    sheet.setColumnWidth(3, 100); // Sheet
    sheet.setColumnWidth(4, 200); // Details
    sheet.setColumnWidth(5, 80);  // Action
    sheet.setColumnWidth(6, 50);  // Method
    
    console.log('[Setup] Created "Data Change Log" sheet');
  }
  
  return sheet;
}


// ========================================
// MERGE LOGIC FUNCTIONS
// ========================================

/**
 * MAIN WORKFLOW: Merge User Database + Vehicle Database then sync to AWS
 */
function mergeAndSyncToAWS() {
  try {
    console.log('[Sync] Starting event-driven EV data workflow');
    console.log('[Info] Source: User Database + Vehicle Database → Master Data');
    console.log('[Info] Triggered by data change event');
    console.log('[Step 1] Merging User and Vehicle data');
    
    const mergeResults = mergeVehicleData();
    
    console.log('[Step 2] Syncing merged data to AWS');
    const syncResults = syncMasterDataToAWS();
    
    sendMergeAndSyncNotification(mergeResults, syncResults);
    console.log('[Success] Event-driven workflow completed');
    
  } catch (error) {
    console.error('[Error] Complete workflow failed:', error);
    logError(error);
    sendErrorNotification(error);
  }
}

/**
 * Merge User Database and Vehicle Database data based on Chassis Number
 */
function mergeVehicleData() {
  try {
    console.log('[Merge] Starting data merge from User and Vehicle databases');
    
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const userSheet = ss.getSheetByName(CONFIG.SALES_SHEET);
    const vehicleSheet = ss.getSheetByName(CONFIG.PRODUCTION_SHEET);
    
    if (!userSheet) throw new Error(`User Database sheet "${CONFIG.SALES_SHEET}" not found`);
    if (!vehicleSheet) throw new Error(`Vehicle Database sheet "${CONFIG.PRODUCTION_SHEET}" not found`);
    
    console.log(`[Info] Reading from "${CONFIG.SALES_SHEET}" (User/Customer data)`);
    console.log(`[Info] Reading from "${CONFIG.PRODUCTION_SHEET}" (Vehicle specifications)`);
    
    const userData = getSheetDataWithHeaders(userSheet);
    const vehicleData = getSheetDataWithHeaders(vehicleSheet);
    
    console.log(`[Info] User Database: ${userData.data.length} records`);
    console.log(`[Info] Vehicle Database: ${vehicleData.data.length} records`);
    
    const mergedData = performChassisBasedMerge(userData, vehicleData);
    const masterSheet = createOrUpdateMasterSheet(ss, mergedData);
    
    const results = {
      userRecords: userData.data.length,
      vehicleRecords: vehicleData.data.length,
      mergedRecords: mergedData.data.length,
      matchedRecords: mergedData.matchedCount,
      orphanedUsers: mergedData.orphanedSales,
      orphanedVehicles: mergedData.orphanedProduction
    };
    
    console.log('[Success] Data merge completed');
    console.log(`[Info] Results: ${results.mergedRecords} total records, ${results.matchedRecords} matched`);
    
    return results;
    
  } catch (error) {
    console.error('[Error] Data merge failed:', error);
    throw error;
  }
}

/**
 * Get sheet data with headers preserved and proper multi-row header handling
 */
function getSheetDataWithHeaders(sheet) {
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  
  if (lastRow <= 1 || lastCol === 0) {
    console.warn(`[Warning] Sheet "${sheet.getName()}" has no data`);
    return { headers: [], data: [] };
  }
  
  console.log(`[Info] Reading ${sheet.getName()}: ${lastRow} rows × ${lastCol} columns`);
  
  const allData = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  let headers = [];
  let dataStartRow = 1;
  
  if (sheet.getName() === 'User Database') {
    headers = allData[1] || [];
    dataStartRow = 2;
  } else if (sheet.getName() === 'Vehicle Database') {
    headers = allData[2] || [];
    dataStartRow = 3;
  } else {
    headers = allData[0] || [];
    dataStartRow = 1;
  }
  
  if (!Array.isArray(headers)) {
    console.error('Headers is not an array:', headers);
    return { headers: [], data: [] };
  }
  
  console.log(`[Info] Using ${headers.length} headers starting from row ${dataStartRow + 1}`);
  
  const dataObjects = [];
  for (let i = dataStartRow; i < allData.length; i++) {
    const row = allData[i];
    const obj = { 
      _sourceSheet: sheet.getName(), 
      _sourceRow: i + 1 
    };
    
    headers.forEach((header, index) => {
      obj[header] = (row && row[index] !== undefined) ? row[index] : '';
    });
    
    dataObjects.push(obj);
  }
  
  return {
    headers: headers,
    data: dataObjects
  };
}

/**
 * Perform intelligent merge based on Chassis Number
 */
function performChassisBasedMerge(userData, vehicleData) {
  console.log('[Merge] Performing chassis-based data merge between databases');
  
  const userMap = createChassisLookupMap(userData.data, 'User Database');
  const vehicleMap = createChassisLookupMap(vehicleData.data, 'Vehicle Database');
  
  const allChassisNumbers = new Set([
    ...Object.keys(userMap),
    ...Object.keys(vehicleMap)
  ]);
  
  console.log(`[Info] Found ${allChassisNumbers.size} unique chassis numbers across both databases`);
  
  const allHeaders = [...new Set([...userData.headers, ...vehicleData.headers])];
  const mergedRecords = [];
  let matchedCount = 0;
  let orphanedUsers = 0;
  let orphanedVehicles = 0;
  
  allChassisNumbers.forEach(chassisNumber => {
    if (!chassisNumber || chassisNumber.trim() === '') return;
    
    const userRecord = userMap[chassisNumber];
    const vehicleRecord = vehicleMap[chassisNumber];
    
    const mergedRecord = {
      _mergeStatus: '',
      _chassisNumber: chassisNumber
    };
    
    if (userRecord && vehicleRecord) {
      mergedRecord._mergeStatus = 'COMPLETE';
      matchedCount++;
      
      allHeaders.forEach(header => {
        mergedRecord[header] = userRecord[header] || vehicleRecord[header] || '';
      });
      
      mergedRecord._userSource = `${userRecord._sourceSheet}:${userRecord._sourceRow}`;
      mergedRecord._vehicleSource = `${vehicleRecord._sourceSheet}:${vehicleRecord._sourceRow}`;
      
    } else if (userRecord && !vehicleRecord) {
      mergedRecord._mergeStatus = 'USER_ONLY';
      orphanedUsers++;
      
      allHeaders.forEach(header => {
        mergedRecord[header] = userRecord[header] || '';
      });
      mergedRecord._userSource = `${userRecord._sourceSheet}:${userRecord._sourceRow}`;
      mergedRecord._vehicleSource = 'NOT_FOUND';
      
    } else if (!userRecord && vehicleRecord) {
      mergedRecord._mergeStatus = 'VEHICLE_ONLY';
      orphanedVehicles++;
      
      allHeaders.forEach(header => {
        mergedRecord[header] = vehicleRecord[header] || '';
      });
      mergedRecord._userSource = 'NOT_FOUND';
      mergedRecord._vehicleSource = `${vehicleRecord._sourceSheet}:${vehicleRecord._sourceRow}`;
    }
    
    mergedRecord._mergeTimestamp = new Date().toISOString();
    mergedRecord._triggerType = 'EVENT_DRIVEN';
    mergedRecords.push(mergedRecord);
  });
  
  mergedRecords.sort((a, b) => {
    const statusOrder = { 'COMPLETE': 0, 'USER_ONLY': 1, 'VEHICLE_ONLY': 2 };
    return statusOrder[a._mergeStatus] - statusOrder[b._mergeStatus];
  });
  
  console.log(`[Success] Merge completed:`);
  console.log(`   - ${matchedCount} complete matches (User + Vehicle)`);
  console.log(`   - ${orphanedUsers} user-only records`);
  console.log(`   - ${orphanedVehicles} vehicle-only records`);
  
  return {
    headers: ['_mergeStatus', '_chassisNumber', '_userSource', '_vehicleSource', '_mergeTimestamp', '_triggerType', ...allHeaders],
    data: mergedRecords,
    matchedCount: matchedCount,
    orphanedSales: orphanedUsers,
    orphanedProduction: orphanedVehicles
  };
}

/**
 * Create lookup map for chassis numbers
 */
function createChassisLookupMap(dataArray, source) {
  const lookupMap = {};
  
  console.log(`[Info] Creating lookup map for ${source} with ${dataArray.length} records`);
  
  dataArray.forEach((record, index) => {
    let chassisNumber = record['Chassis Number'] || '';
    chassisNumber = chassisNumber.toString().trim().toUpperCase();
    
    if (chassisNumber && chassisNumber !== '' && chassisNumber !== 'NA') {
      if (lookupMap[chassisNumber]) {
        console.warn(`[Warning] Duplicate chassis number in ${source}: ${chassisNumber}`);
      } else {
        lookupMap[chassisNumber] = record;
      }
    }
  });
  
  console.log(`[Info] Created lookup map for ${source}: ${Object.keys(lookupMap).length} unique chassis numbers`);
  return lookupMap;
}

/**
 * Create or update Master Data sheet with merged data
 */
function createOrUpdateMasterSheet(spreadsheet, mergedData) {
  let masterSheet = spreadsheet.getSheetByName(CONFIG.MASTER_SHEET);
  
  if (!masterSheet) {
    console.log(`[Info] Creating new "${CONFIG.MASTER_SHEET}" sheet`);
    masterSheet = spreadsheet.insertSheet(CONFIG.MASTER_SHEET);
  } else {
    console.log(`[Info] Updating existing "${CONFIG.MASTER_SHEET}" sheet`);
    masterSheet.clear();
  }
  
  if (mergedData.data.length === 0) {
    throw new Error('No merged data to write to Master Data sheet');
  }
  
  masterSheet.getRange(1, 1, 1, mergedData.headers.length)
    .setValues([mergedData.headers])
    .setFontWeight('bold')
    .setBackground('#e8f4fd');
  
  const dataArray = mergedData.data.map(record => 
    mergedData.headers.map(header => record[header] || '')
  );
  
  if (dataArray.length > 0) {
    masterSheet.getRange(2, 1, dataArray.length, mergedData.headers.length)
      .setValues(dataArray);
  }
  
  masterSheet.setFrozenRows(1);
  masterSheet.autoResizeColumns(1, Math.min(mergedData.headers.length, 15));
  
  console.log(`[Info] Master Data sheet updated: ${dataArray.length} records × ${mergedData.headers.length} columns`);
  return masterSheet;
}

// ========================================
// AWS SYNC FUNCTIONS
// ========================================

/**
 * Main sync function - works with merged data from Master Data sheet
 */
function syncMasterDataToAWS() {
  try {
    console.log('[Sync] Starting master data sync to AWS');
    console.log('[Info] Reading from "Master Data" sheet (merged User + Vehicle data)');
    console.log('API Endpoint:', CONFIG.AWS_API_URL);
    
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MASTER_SHEET);
    if (!sheet) {
      throw new Error(`Sheet "${CONFIG.MASTER_SHEET}" not found. Run mergeVehicleData() first.`);
    }
    
    const data = getSheetData(sheet);
    const results = processBatchSync(data);
    
    logSyncResults(results);
    console.log('[Success] Master data sync completed');
    return results;
    
  } catch (error) {
    console.error('[Error] Sync failed:', error);
    throw error;
  }
}

/**
 * Get all data from sheet
 */
function getSheetData(sheet) {
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow <= 1) {
    throw new Error('No data found in sheet');
  }
  console.log(`[Info] Found ${lastRow - 1} records in ${lastCol} columns`);
  
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const data = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  
  return data.map((row, index) => {
    const obj = {};
    headers.forEach((header, colIndex) => {
      obj[header] = row[colIndex] || '';
    });
    obj._rowNumber = index + 2;
    return obj;
  });
}

/**
 * Enhanced processBatchSync - Minimize individual logging
 */
function processBatchSync(data) {
  const results = {
    total: data.length,
    success: 0,
    failed: 0,
    errors: [],
    startTime: new Date()
  };
  
  console.log(`[Sync] Starting batch sync: ${data.length} records in ${Math.ceil(data.length/CONFIG.BATCH_SIZE)} batches`);
  
  for (let i = 0; i < data.length; i += CONFIG.BATCH_SIZE) {
    const batch = data.slice(i, i + CONFIG.BATCH_SIZE);
    const batchNum = Math.floor(i/CONFIG.BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(data.length/CONFIG.BATCH_SIZE);
    
    console.log(`[Sync] Batch ${batchNum}/${totalBatches}: ${batch.length} records`);
    
    batch.forEach(record => {
      const result = syncSingleRecord(record);
      if (result.success) {
        results.success++;
      } else {
        results.failed++;
        results.errors.push({
          chassis: record['Chassis Number'] || record._chassisNumber || 'Unknown',
          row: record._rowNumber,
          error: result.error
        });
      }
    });
    
    // Brief pause between batches
    if (i + CONFIG.BATCH_SIZE < data.length) {
      Utilities.sleep(1000);
    }
  }
  
  results.endTime = new Date();
  results.duration = (results.endTime - results.startTime) / 1000; // seconds
  
  console.log(`[Success] Sync completed in ${results.duration}s: ${results.success}/${results.total}`);
  
  return results;
}


/**
 * Sync single record - NO INDIVIDUAL LOGGING
 */
function syncSingleRecord(record) {
  let lastError;
  const chassisNumber = record['Chassis Number'] || record._chassisNumber || 'Unknown';
  
  for (let attempt = 1; attempt <= CONFIG.RETRY_COUNT; attempt++) {
    try {
      // Only log first attempt for monitoring
      if (attempt === 1) {
        console.log(`[Sync] Processing ${chassisNumber}`);
      }
      
      const payload = formatRecordForAPI(record);
      const response = callAWSAPI(payload);
      
      if (response.success) {
        // Only log success to console, not to sheet
        console.log(`[Success] ${chassisNumber}`);
        return { success: true };
      } else {
        throw new Error(response.error || 'Unknown API error');
      }
      
    } catch (error) {
      lastError = error;
      
      if (attempt < CONFIG.RETRY_COUNT) {
        console.warn(`[Warning] Retry ${attempt + 1} for ${chassisNumber}`);
        Utilities.sleep(2000 * attempt);
      }
    }
  }
  
  console.error(`[Error] Failed ${chassisNumber}: ${lastError.message}`);
  return { success: false, error: lastError.message };
}


/**
 * Normalize Vehicle Database field names to API format
 */
function normalizeFieldName(fieldName) {
  // Handle specific known mappings first
  const knownMappings = {
    'Chassis Number': 'ChassisNumber',
    'Model Number': 'Model_Number',
    'Phone Number': 'CustomerMobile',
    'Customer Name': 'Name',
    'E-mail': 'Email',
    'Battery Capacity (KW.h)': 'Battery_Capacity_KWh',
    'Battery Capacity': 'Battery_Capacity_KWh',
    'Motor Type': 'Motor_Type',
    'Motor Model': 'Motor_Model',
    'Motor code': 'Motor_code',
    'Motor IP Rating': 'Motor_IP_Rating',
    'Motor Placement': 'Motor_Placement',
    'Motor Rated power [KW]': 'Motor_Rated_power_KW',
    'Motor Peak power [KW]': 'Motor_Peak_power_KW',
    'Motor Warranty': 'Motor_Warranty',
    'Max power [KW] @ RPM': 'Max_power_KW_RPM',
    'Rated Torque[Nm] @ RPM': 'Rated_Torque_Nm_RPM',
    'Max Torque [Nm] @ RPM': 'Peak_Torque_Nm_RPM',
    'Timing belt': 'Timing_belt',
    'Drive wheels': 'Drive_wheels',
    'Max speed [km/h]': 'Max_speed_kmh',
    'Acceleration (0-40km/h) @ Kg': 'Acceleration_0_40kmh',
    'Gradeability (deg)': 'Gradeability_deg',
    'Riding Modes': 'Riding_Modes',
    'Range (km)': 'Range_km',
    'Battery Make': 'Battery_Make',
    'Battery Type': 'Battery_Type',
    'Battery Serial Number': 'Battery_Serial_Number',
    'Battery Warranty': 'Battery_Warranty',
    'Chassis Type': 'Chassis_Type',
    'Battery Weight (kgs)': 'Battery_Weight_kgs',
    'Braking System': 'Braking_System',
    'Charger Type': 'Charger_Type',
    'Cell Type': 'Cell_Type',
    'Battery temperature [C]': 'Battery_temperature_C',
    'Fast charge time [h]': 'Fast_charge_time_h',
    'Charging connector type': 'Charging_connector_type',
    'Charging time [h]': 'Charging_time_h',
    'Consumption [KW⋅h/100 km]': 'Consumption_KWh_100km',
    'Maximum charging power [kW]': 'Maximum_charging_power_kW',
    'BMS Make': 'BMS_Make',
    'VCU Serial Number': 'VCU_Serial_Number',
    'VCU generation Software Version': 'VCU_generation',
    'Display Serial Number': 'Display_Serial_Number',
    'Display Type': 'Display_Type',
    'Display Size (in)': 'Display_Size_in',
    'Touch screen display': 'Touch_screen_display',
    'Digital Display Type': 'Digital_Display_Type',
    'Headlight Type': 'Headlight_Type',
    'Brake/Tail Light': 'Brake_Tail_Light',
    'Turn Signal': 'Turn_Signal',
    'Head Light Height Adjustment': 'Head_Light_Height_Adjustment',
    'Storage Light': 'Storage_Light',
    'Keyless lock/Unlock': 'Keyless_lock_Unlock',
    'Ketless Entry UID': 'Ketless_Entry_UID',
    'Keyless Entry UID': 'Keyless_Entry_UID',
    'Regenerative Braking': 'Regenerative_Braking',
    'Mobile App connectivity': 'Mobile_App_connectivity',
    'C-Type Port': 'C_Type_Port',
    'USB Port': 'USB_Port',
    'Motor Immobilizer': 'Motor_Immobilizer',
    'Hill Hold': 'Hill_Hold',
    'Ride Height Adjustment': 'Ride_Height_Adjustment',
    'Side Stand': 'Side_Stand',
    'Double Stand': 'Double_Stand',
    'Body type': 'Body_type',
    'City manufactured in': 'City_manufactured_in',
    'Number of seater': 'Number_of_seater',
    'Length [mm]': 'Length_mm',
    'Width [mm]': 'Width_mm',
    'Seat Height [mm]': 'Seat_Height_mm',
    'Wheelbase [mm]': 'Wheelbase_mm',
    'Kerb weight [kg]': 'Kerb_weight_kg',
    'Ground clearance [mm]': 'Ground_clearance_mm',
    'Max storage capacity [l]': 'Max_storage_capacity_l',
    'Payload [kg]': 'Payload_kg',
    'Disc sizes (mm)': 'Disc_sizes_mm',
    'Front Wheel size (in)': 'Front_Wheel_size_in',
    'Rear Wheel size (in)': 'Rear_Wheel_size_in',
    'Front Tyre Size': 'Front_Tyre_Size',
    'Rear Tyre Size': 'Rear_Tyre_Size',
    'Tyre Pressure (PSI)': 'Tyre_Pressure_PSI',
    'Tyre Type': 'Tyre_Type',
    'Wheel Type': 'Wheel_Type',
    'Front brakes': 'Front_brakes',
    'Rear brakes': 'Rear_brakes',
    'Front suspension': 'Front_suspension',
    'Rear suspension': 'Rear_suspension',
    'Year from (Generation)': 'Year_from',
    'Year to (Generation)': 'Year_to',
    'Manufacturing Date (Month/Year)': 'Manufacturing_Date',
    'Aadhaar Number': 'Aadhaar_Number',
    'Insurance Number': 'Insurance_Number',
    'Insurance Company': 'Insurance_Company',
    'Registration Number': 'Registration_Number',
    'Date of Purchase': 'Date_of_Purchase',
    'Service Cycle': 'Service_Cycle',
    'Service Cycle Start KM': 'Service_Cycle_Start_KM',
    'Service Cycle End Km': 'Service_Cycle_End_KM'
  };
  
  // Check if we have a known mapping
  if (knownMappings[fieldName]) {
    return knownMappings[fieldName];
  }
  
  // Generic normalization for unmapped fields
  return fieldName
    .replace(/\s+/g, '_')           // Spaces to underscores
    .replace(/[()\[\]]/g, '')       // Remove brackets
    .replace(/@/g, '')              // Remove @ symbol
    .replace(/[⋅·]/g, '')           // Remove dot operators
    .replace(/\//g, '_')            // Slashes to underscores
    .replace(/_+/g, '_')            // Multiple underscores to single
    .replace(/^_|_$/g, '');         // Remove leading/trailing underscores
}

/**
 * Format record for API - DYNAMIC FIELD MAPPING + EXPLICIT MAPPINGS
 */
function formatRecordForAPI(record) {
  // Helper function to ensure all values are strings for DynamoDB
  const ensureString = (value) => {
    if (value === null || value === undefined || value === '') {
      return '';
    }
    return value.toString().trim();
  };
  
  // START with explicit critical field mappings (handle common variations)
  const formatted = {
    // ✅ CORE IDENTIFICATION FIELDS
    Chassis_Number: ensureString(record['Chassis Number'] || record._chassisNumber),
    CustomerMobile: ensureString(record['Phone Number']), // ✅ SINGLE phone field mapping
    
    // ✅ CUSTOMER INFORMATION
    Name: ensureString(record.Name || record['Customer Name']),
    Email: ensureString(record['E-mail'] || record.Email),
    Address: ensureString(record.Address),
    City: ensureString(record.City),
    Age: ensureString(record.Age),
    Gender: ensureString(record.Gender),
    
    // ✅ VEHICLE INFORMATION  
    Model_Number: ensureString(record['Model Number']),
    Make: ensureString(record.Make),
    Model: ensureString(record.Model),
    Colour: ensureString(record.Colour || record.Color),
    
    // ✅ TECHNICAL SPECIFICATIONS
    Battery_Capacity_KWh: ensureString(record['Battery Capacity (KW.h)'] || record['Battery Capacity']),
    Motor_Type: ensureString(record['Motor Type']),
    Max_speed_kmh: ensureString(record['Max speed [km/h]'] || record['Max Speed']),
    Range_km: ensureString(record['Range (km)'] || record.Range),
    
    // ✅ BATTERY & CHASSIS SPECIFICATIONS
    Tyre_Pressure_PSI: ensureString(record['Tyre Pressure (PSI)']),
    Chassis_Type: ensureString(record['Chassis Type']),
    Braking_System: ensureString(record['Braking System']),
    Cell_Type: ensureString(record['Cell Type']),
    
    // ✅ SERVICE TRACKING FIELDS
    Service_Cycle: ensureString(record['Service Cycle']),
    Service_Cycle_Start_KM: ensureString(record['Service Cycle Start KM']),
    Service_Cycle_End_KM: ensureString(record['Service Cycle End Km']),

    // ✅ DISPLAY & CONNECTIVITY FIELDS (EXPLICIT)
    Display_Serial_Number: ensureString(record['Display Serial Number'] || record.Display_Serial_Number),
    Display_Type: ensureString(record['Display Type'] || record.Display_Type),
    Display_Size_in: ensureString(record['Display Size (in)'] || record['Display Size']),
    Keyless_Entry_UID: ensureString(record['Keyless Entry UID'] || record.Keyless_Entry_UID || record['Ketless Entry UID']),

    // ✅ DOCUMENTATION FIELDS
    Aadhaar_Number: ensureString(record['Aadhaar Number']),
    Insurance_Number: ensureString(record['Insurance Number']),
    Insurance_Company: ensureString(record['Insurance Company']),
    Registration_Number: ensureString(record['Registration Number']),
    Date_of_Purchase: ensureString(record['Date of Purchase']),
    
    // ✅ SYSTEM METADATA
    sync_timestamp: new Date().toISOString(),
    sync_source: 'Creatara_Google_Sheets_EventDriven',
    api_version: 'prod-v1',
    merge_status: ensureString(record._mergeStatus || 'COMPLETE'),
    trigger_type: ensureString(record._triggerType || 'EVENT_DRIVEN')
  };
  
  // ✅ DYNAMIC FIELD MAPPING: Include ALL non-empty fields from Master Data
  // Uses comprehensive field name normalization to ensure proper API mapping
  const fieldsToSkip = ['_sourceSheet', '_sourceRow', '_mergeStatus', '_chassisNumber', '_userSource', '_vehicleSource', '_mergeTimestamp', '_triggerType'];
  
  Object.keys(record).forEach(key => {
    // Skip internal metadata fields
    if (fieldsToSkip.includes(key)) {
      return;
    }
    
    const value = ensureString(record[key]);
    
    // Only add non-empty values
    if (value && value !== '' && value !== 'NA' && value !== 'na' && value !== 'N/A') {
      // Use proper field name normalization
      const awsFieldName = normalizeFieldName(key);
      
      // Only add if not already in formatted (explicit mappings take precedence)
      if (!formatted.hasOwnProperty(awsFieldName)) {
        formatted[awsFieldName] = value;
      }
    }
  });
  
  // ✅ CLEAN REMOVAL of empty/undefined fields (final cleanup)
  Object.keys(formatted).forEach(key => {
    const value = formatted[key];
    if (value === '' || value === 'undefined' || value === null || value === 'null') {
      delete formatted[key];
    }
  });
  
  // Minimal logging for production monitoring
  console.log(`[Info] Formatted record: ${formatted.Chassis_Number || 'Unknown'} (${Object.keys(formatted).length} fields)`);
  
  return formatted;
}


/**
 * Call AWS API
 */
function callAWSAPI(payload) {
  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Creatara-Apps-Script-EventDriven/1.0'
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  
  try {
    console.log(`[API] Calling: ${CONFIG.AWS_API_URL}`);
    const response = UrlFetchApp.fetch(CONFIG.AWS_API_URL, options);
    const responseCode = response.getResponseCode();
    const responseText = response.getContentText();
    
    console.log(`[API] Response: ${responseCode}`);
    
    if (responseCode === 201 || responseCode === 200) {
      return { success: true, data: responseText };
    } else {
      throw new Error(`API Error ${responseCode}: ${responseText}`);
    }
    
  } catch (error) {
    console.error(`[Error] Network error: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Log sync results - ONE ENTRY PER COMPLETE SYNC OPERATION
 */
function logSyncResults(results) {
  try {
    const sheet = getOrCreateLogSheet();
    const currentRows = sheet.getLastRow();
    
    // Auto-cleanup: Keep only last 30 complete sync operations
    if (currentRows > 31) {
      const rowsToDelete = currentRows - 31;
      sheet.deleteRows(2, rowsToDelete);
      console.log(`[Info] Cleaned up ${rowsToDelete} old sync entries`);
    }
    
    // Create single summary entry for entire sync operation
    const timestamp = new Date();
    const successRate = ((results.success / results.total) * 100).toFixed(1);
    
    // Create detailed summary
    const summary = `${results.success}/${results.total} records`;
    const errorSummary = results.errors.length > 0 
      ? `${results.errors.length} failed` 
      : 'All OK';
    
    const statusIcon = results.success === results.total ? '✅' : 
                      results.success > 0 ? '⚠️' : '❌';
    
    // Single row for entire sync operation
    sheet.appendRow([
      timestamp,
      results.total,           // Total records processed
      results.success,         // Successfully synced
      results.failed,          // Failed records
      errorSummary,           // Error summary (not full details)
      `${successRate}%`,      // Success percentage
      'COMPLETE_SYNC',        // Operation type
      statusIcon              // Visual status
    ]);
    
    console.log(`[Info] Sync operation logged: ${summary} (${successRate}%)`);
    
  } catch (error) {
    console.error('[Error] Failed to log sync results:', error);
  }
}



/**
 * Create optimized sync log sheet with better headers
 */
function getOrCreateLogSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.LOG_SHEET);
  
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.LOG_SHEET);
    
    // Clear, descriptive headers
    sheet.getRange('A1:H1').setValues([[
      'Sync Time', 'Records', 'Success', 'Failed', 'Error Summary', 'Success Rate', 'Operation', 'Status'
    ]]);
    
    // Professional styling
    sheet.getRange('A1:H1')
      .setFontWeight('bold')
      .setBackground('#4CAF50')
      .setFontColor('white')
      .setFontSize(11);
    
    sheet.setFrozenRows(1);
    
    // Optimized column widths
    sheet.setColumnWidth(1, 140); // Sync Time
    sheet.setColumnWidth(2, 70);  // Records
    sheet.setColumnWidth(3, 70);  // Success
    sheet.setColumnWidth(4, 60);  // Failed
    sheet.setColumnWidth(5, 150); // Error Summary
    sheet.setColumnWidth(6, 90);  // Success Rate
    sheet.setColumnWidth(7, 100); // Operation
    sheet.setColumnWidth(8, 60);  // Status
    
    console.log('[Setup] Created sync log sheet');
  }
  
  return sheet;
}



/**
 * Enhanced error logging - OPTIMIZED
 */
function logError(error) {
  try {
    const sheet = getOrCreateLogSheet();
    const timestamp = new Date();
    
    // Compact error message
    const compactError = compactString(error.message, 100);
    
    sheet.appendRow([
      timestamp,
      'ERR', // Abbreviated
      0,
      1,
      compactError,
      '0%',
      'ED',
      '❌'
    ]);
    
    console.log('[Info] Error logged');
    
  } catch (logError) {
    console.error('[Error] Failed to log error:', logError);
  }
}


function sendErrorNotification(error) {
  // No email notifications - just console log
  console.error('[Error] Critical error in event-driven sync:', error.message);
  console.error('[Time]', new Date().toLocaleString());
  console.error('[API]', CONFIG.AWS_API_URL);
}

// ========================================
// NOTIFICATION FUNCTIONS
// ========================================

/**
 * Enhanced notification - ONE SUMMARY LOG ENTRY
 */
function sendMergeAndSyncNotification(mergeResults, syncResults) {
  const successRate = ((syncResults.success / syncResults.total) * 100).toFixed(1);
  
  // Comprehensive console summary
  console.log('[Summary] SYNC OPERATION COMPLETED:');
  console.log(`   - Merged: ${mergeResults.matchedRecords}/${mergeResults.mergedRecords} records`);
  console.log(`   - Synced: ${syncResults.success}/${syncResults.total} to AWS (${successRate}%)`);
  
  if (syncResults.failed > 0) {
    console.log(`   - Failed: ${syncResults.failed} records`);
    // Log first few errors for debugging
    syncResults.errors.slice(0, 3).forEach(error => {
      console.log(`      · ${error.chassis}: ${error.error}`);
    });
  }
  
  // Single entry to sync log sheet
  logSyncResults(syncResults);
}



// ========================================
// TEST AND SETUP FUNCTIONS
// ========================================

/**
 * Test API connection - Self-contained version with string formatting
 */
function testAPIConnection() {
  console.log('🧪 Testing API connection...');
  console.log('📡 Endpoint:', CONFIG.AWS_API_URL);
  
  const testPayload = {
    'Chassis_Number': 'TEST_' + Date.now(),
    'Name': 'Test Customer - Event Driven',
    'CustomerMobile': '+91-9876543210', // ✅ FIXED: Use correct field name
    'Model_Number': 'VE4',
    'Make': 'Creatara',
    'sync_timestamp': new Date().toISOString(),
    'sync_source': 'Creatara_Google_Sheets_EventDriven_Test',
    'api_version': 'prod-v1',
    'trigger_type': 'MANUAL_TEST'
  };
  
  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Creatara-Apps-Script-EventDriven-Test/1.0'
    },
    payload: JSON.stringify(testPayload),
    muteHttpExceptions: true
  };
  
  try {
    console.log('[Test] Sending test request to AWS');
    
    const response = UrlFetchApp.fetch(CONFIG.AWS_API_URL, options);
    const responseCode = response.getResponseCode();
    const responseText = response.getContentText();
    
    console.log(`[Test] Response Code: ${responseCode}`);
    console.log(`[Test] Response Text: ${responseText}`);
    
    if (responseCode === 201 || responseCode === 200) {
      console.log('[Success] API Connection Test PASSED');
      console.log('[Success] Ready for event-driven sync');
      return true;
    } else {
      console.error(`[Error] API Connection Test FAILED`);
      console.error(`[Error] HTTP Error ${responseCode}: ${responseText}`);
      return false;
    }
    
  } catch (error) {
    console.error('[Error] API Connection Test FAILED');
    console.error('[Error] Network Error:', error.message);
    return false;
  }
}

/**
 * Validate setup for event-driven sync
 */
function validateEventDrivenSetup() {
  console.log('[Setup] Validating event-driven sync configuration');
  const issues = [];
  
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  const userSheet = ss.getSheetByName(CONFIG.SALES_SHEET);
  if (userSheet) {
    console.log(`[Setup] User Database sheet found with ${userSheet.getLastRow()-1} records`);
  } else {
    issues.push(`[Error] User Database sheet not found`);
  }
  
  const vehicleSheet = ss.getSheetByName(CONFIG.PRODUCTION_SHEET);
  if (vehicleSheet) {
    console.log(`[Setup] Vehicle Database sheet found with ${vehicleSheet.getLastRow()-1} records`);
  } else {
    issues.push(`[Error] Vehicle Database sheet not found`);
  }
  
  if (CONFIG.AWS_API_URL.includes('7sq2mm2c13.execute-api.ap-south-1.amazonaws.com')) {
    console.log('[Setup] API URL configured correctly');
  } else {
    issues.push('[Error] API URL configuration issue');
  }
  
  console.log('[Setup] Email notifications disabled (for efficiency)');
  console.log('[Setup] Event-driven triggers will be created');
  
  if (issues.length === 0) {
    console.log('[Success] Setup validation PASSED - Ready for real-time sync');
    return true;
  } else {
    console.error('[Error] Setup validation FAILED:');
    issues.forEach(issue => console.error(issue));
    return false;
  }
}



/**
 * Manual trigger for complete workflow
 */
function runCompleteWorkflowNow() {
  console.log('[Manual] Starting manual event-driven workflow');
  logDataChange('MANUAL_TRIGGER', 'SYSTEM', 'Manual execution requested', 'SYNC_TRIGGERED');
  mergeAndSyncToAWS();
}

/**
 * Updated quick start for event-driven system
 */
function quickStart() {
  console.log('[Setup] CREATARA EV SYSTEM - EVENT-DRIVEN QUICK START');
  console.log('[Info] Sheet Structure: User Database + Vehicle Database → Master Data');
  console.log('[Info] Sync Method: REAL-TIME EVENT-DRIVEN (only when data changes)');
  console.log('[Info] Efficiency: MAXIMUM (zero API calls when no changes)');
  console.log('API ID: 7sq2mm2c13');
  console.log('');
  
  console.log('[Step 1] Validating setup');
  if (!validateEventDrivenSetup()) {
    console.error('[Error] Setup validation failed');
    return;
  }
  
  console.log('[Step 2] Testing merge logic');
  try {
    testMergeLogicOnly();
  } catch (error) {
    console.error('[Error] Merge test failed:', error.message);
    return;
  }
  
  console.log('[Step 3] Testing API connection');
  if (!testAPIConnection()) {
    console.error('[Error] API test failed');
    return;
  }
  
  console.log('[Step 4] Setting up event-driven triggers');
  setupEventDrivenSync();
  
  console.log('[Success] Event-driven setup complete! Your EV management system is ready');
  console.log('[Info] Real-time sync enabled for User Database and Vehicle Database');
  console.log('[Info] Efficient operation: Zero API calls when no data changes');
  console.log('[Info] Tracking: Data Change Log sheet monitors all modifications');
  console.log('[Info] Test: Edit any cell in User/Vehicle Database to see instant sync');
}

/**
 * Compact string for space optimization
 */
function compactString(str, maxLength) {
  if (!str || str.length <= maxLength) {
    return str;
  }
  
  // Smart truncation with ellipsis
  return str.substring(0, maxLength - 3) + '...';
}

/**
 * Weekly cleanup function to manage log sizes
 * Call this manually or set up a weekly trigger
 */
function performWeeklyLogCleanup() {
  console.log('[Maintenance] Starting weekly log cleanup');
  
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Clean up Change Log (keep last 50 entries)
    const changeLogSheet = ss.getSheetByName(CONFIG.CHANGE_LOG_SHEET);
    if (changeLogSheet) {
      const rows = changeLogSheet.getLastRow();
      if (rows > 51) {
        const toDelete = rows - 51;
        changeLogSheet.deleteRows(2, toDelete);
        console.log(`[Maintenance] Cleaned ${toDelete} change log entries`);
      }
    }
    
    // Clean up Sync Logs (keep last 30 entries)
    const syncLogSheet = ss.getSheetByName(CONFIG.LOG_SHEET);
    if (syncLogSheet) {
      const rows = syncLogSheet.getLastRow();
      if (rows > 31) {
        const toDelete = rows - 31;
        syncLogSheet.deleteRows(2, toDelete);
        console.log(`[Maintenance] Cleaned ${toDelete} sync log entries`);
      }
    }
    
    console.log('[Success] Weekly cleanup completed');
    
    // Log the cleanup action
    logDataChange('CLEANUP', 'SYSTEM', 'Weekly log cleanup performed', 'COMPLETED');
    
  } catch (error) {
    console.error('[Error] Weekly cleanup failed:', error);
  }
}

/**
 * Set up automatic weekly cleanup (optional)
 */
function setupWeeklyCleanup() {
  // Delete existing weekly triggers
  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === 'performWeeklyLogCleanup') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  
  // Create new weekly trigger (runs every Sunday at 2 AM)
  ScriptApp.newTrigger('performWeeklyLogCleanup')
    .timeBased()
    .everyWeeks(1)
    .onWeekDay(ScriptApp.WeekDay.SUNDAY)
    .atHour(2)
    .create();
  
  console.log('[Setup] Weekly cleanup trigger created');
}

/**
 * One-time cleanup to sync all records with new field mapping
 * Run this ONCE after updating formatRecordForAPI
 */
function cleanupExistingRecords() {
  console.log('[Maintenance] Starting one-time cleanup of existing records');
  console.log('[Info] This will re-sync all records with clean field mapping');
  
  // Note: Removed Browser.msgBox() - not supported in event-driven contexts
  console.log('[Warning] Running cleanup - this will re-sync ALL records to remove unwanted fields');
  
  try {
    // Run complete workflow to re-sync everything with clean mapping
    console.log('[Sync] Starting cleanup sync');
    mergeAndSyncToAWS();
    console.log('[Success] Cleanup completed! All records now use unified field naming');
    
    // Log the cleanup
    logDataChange('FIELD_CLEANUP', 'SYSTEM', 'Unified field naming applied', 'CLEANUP_COMPLETED');
    
  } catch (error) {
    console.error('[Error] Cleanup failed:', error);
    logError(error);
  }
}



